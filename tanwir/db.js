/* ============================================================
   تنوير — طبقة البيانات (Supabase)
   ============================================================
   كل التعامل مع السيرفر هنا. لو الشبكة وقعت أو المشروع صحّي
   متوقف، الدوال بترجع { offline: true } بدل ما ترمي استثناء،
   والواجهة بتكمل شغل محلي.
   ============================================================ */
(function () {
  'use strict';

  var URL_BASE = 'https://onyafowdxqsfszzjxqbk.supabase.co';
  var ANON = 'sb_publishable_8pKrfP5xe1DRe-Yz_l9Gug_iFe5DnqH';
  var TIMEOUT = 9000;

  function rpc(name, body, opt) {
    /* التسجيل والدخول بيعملوا شغل أكتر على السيرفر — بنستناهم مدة أطول بدل ما نقول «مش قادر أوصل» */
    var slow = !!(opt && opt.timeout) || /signup|login|reset/i.test(name);
    var wait = slow ? 30000 : TIMEOUT;
    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, wait) : null;
    return fetch(URL_BASE + '/rest/v1/rpc/' + name, {
      method: 'POST',
      headers: {
        'apikey': ANON,
        'Authorization': 'Bearer ' + ANON,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body || {}),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) {
      if (timer) clearTimeout(timer);
      if (!r.ok) return r.text().then(function (t) { throw new Error('http ' + r.status + ' ' + t.slice(0, 120)); });
      return r.json();
    }).catch(function (err) {
      if (timer) clearTimeout(timer);
      return { offline: true, error: String(err && err.message || err) };
    });
  }

  /* ---------- تشفير كلمة السر (PBKDF2 في المتصفح) ---------- */
  function hex(buf) {
    return Array.prototype.map.call(new Uint8Array(buf), function (b) {
      return ('0' + b.toString(16)).slice(-2);
    }).join('');
  }
  function rand(n) {
    var a = new Uint8Array(n);
    (window.crypto || window.msCrypto).getRandomValues(a);
    return hex(a.buffer);
  }
  function hash(password, salt) {
    var enc = new TextEncoder();
    if (!window.crypto || !window.crypto.subtle) return Promise.resolve('plain:' + salt + ':' + password);
    return window.crypto.subtle.importKey('raw', enc.encode(password), { name: 'PBKDF2' }, false, ['deriveBits'])
      .then(function (key) {
        return window.crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode(salt), iterations: 60000, hash: 'SHA-256' }, key, 256);
      })
      .then(hex);
  }

  /* ---------- الجلسة ---------- */
  var SESSION_KEY = 'tanwir.session.v1';

  function saveSession(s) {
    try { localStorage.setItem(SESSION_KEY, JSON.stringify(s)); } catch (e) {}
    /* علامة إن الجهاز ده دخل بحساب قبل كده — بتفرق في إن أي تبويب يفتح افتراضيًا */
    try { localStorage.setItem('tanwir.hadSession', '1'); } catch (e) {}
  }
  function readSession() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch (e) { return null; }
  }
  function clearSession() {
    try { localStorage.removeItem(SESSION_KEY); } catch (e) {}
  }

  var api = {
    isLive: true,
    session: readSession(),

    hash: hash,
    rand: rand,

    signup: function (username, password, display, branch) {
      var salt = rand(12);
      return hash(password, salt).then(function (h) {
        return rpc('tanwir_signup', {
          p_username: username, p_display: display, p_branch: branch, p_hash: h, p_salt: salt
        });
      }).then(function (res) {
        if (res && res.token) { api.session = res; saveSession(res); }
        return res;
      });
    },

    login: function (username, password) {
      /* محتاجين الـ salt: بنجيبه من دالة مساعدة عبر محاولة دخول بكلمة السر؟ */
      /* الحل: نخزّن الـ salt محليًا عند التسجيل على نفس الجهاز، ولو مش موجود نطلب من السيرفر salt */
      return rpc('tanwir_salt', { p_username: username }).then(function (s) {
        if (!s || s.offline) return s;
        if (!s.salt) return { error: 'no_user' };
        return hash(password, s.salt).then(function (h) {
          return rpc('tanwir_login', { p_username: username, p_hash: h });
        });
      }).then(function (res) {
        if (res && res.token) { api.session = res; saveSession(res); }
        return res;
      });
    },

    logout: function () { api.session = null; clearSession(); },

    me: function () {
      if (!api.session || !api.session.token) return Promise.resolve({ guest: true });
      return rpc('tanwir_me', { p_token: api.session.token });
    },

    signup3: function (username, password, display, branch, ref, device, code) {
      var salt = rand(12);
      /* كود الاسترجاع بيتعمله hash بملح ثابت مربوط باسم المستخدم، عشان السيرفر يقدر يطابقه بعدين */
      var csalt = 'rec|' + String(username || '').toLowerCase();
      return Promise.all([hash(password, salt), hash(code || '', csalt)]).then(function (hs) {
        return rpc('tanwir_signup3', {
          p_username: username, p_display: display, p_branch: branch, p_hash: hs[0], p_salt: salt,
          p_ref: ref || null, p_device: device || null, p_rec_hash: hs[1], p_rec_salt: csalt
        });
      }).then(function (res) {
        if (res && res.token) { api.session = res; saveSession(res); }
        return res;
      });
    },

    resetPassword: function (username, code, newPass) {
      var salt = rand(12);
      var csalt = 'rec|' + String(username || '').toLowerCase();
      return Promise.all([hash(newPass, salt), hash(code || '', csalt)]).then(function (hs) {
        return rpc('tanwir_reset_password', { p_username: username, p_code_hash: hs[1], p_new_hash: hs[0], p_new_salt: salt });
      }).then(function (res) {
        if (res && res.token) { api.session = res; saveSession(res); }
        return res;
      });

    },

    adminNewRecovery: function (username, codeHash, codeSalt) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_admin_new_recovery', { p_token: api.session.token, p_username: username, p_code_hash: codeHash, p_code_salt: codeSalt });
    },

    signup2: function (username, password, display, branch, ref, device) {
      var salt = rand(12);
      return hash(password, salt).then(function (h) {
        return rpc('tanwir_signup2', {
          p_username: username, p_display: display, p_branch: branch, p_hash: h, p_salt: salt,
          p_ref: ref || null, p_device: device || null
        });
      }).then(function (res) {
        if (res && res.token) { api.session = res; saveSession(res); }
        return res;
      });
    },

    /* ---------- المراحل ---------- */
    stages: function () {
      return rpc('tanwir_stages_get', { p_token: (api.session && api.session.token) || null });
    },
    aiGrade: function (image, question, modelAnswer) {
      if (!api.session || !api.session.token) return Promise.resolve({ error: 'guest' });
      var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 60000) : null;
      return fetch(URL_BASE + '/functions/v1/tanwir_assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'apikey': ANON, 'Authorization': 'Bearer ' + ANON },
        body: JSON.stringify({ token: api.session.token, mode: 'grade', message: question || 'تصحيح إجابة مقالية', image: image, question: question || '', model_answer: modelAnswer || '' }),
        signal: ctrl ? ctrl.signal : undefined
      }).then(function (r) {
        if (timer) clearTimeout(timer);
        return r.json().catch(function () { return {}; });
      }).catch(function () {
        if (timer) clearTimeout(timer);
        return { offline: true };
      });
    },

    attemptGet: function (kind, key) {
      if (!api.session || !api.session.token) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_attempt_get', { p_token: api.session.token, p_kind: kind, p_key: key });
    },
    attemptSave: function (kind, key, payload) {
      if (!api.session || !api.session.token) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_attempt_save', { p_token: api.session.token, p_kind: kind, p_key: key, p_payload: payload || {} });
    },
    attemptClear: function (kind, key) {
      if (!api.session || !api.session.token) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_attempt_clear', { p_token: api.session.token, p_kind: kind, p_key: key });
    },

    stageStart: function (subject, idx) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_stage_start', { p_token: api.session.token, p_subject: subject, p_idx: idx });
    },
    stageSubmit: function (subject, idx, answers, essays) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_stage_submit', { p_token: api.session.token, p_subject: subject, p_idx: idx, p_answers: answers || {}, p_essays: essays || {} });
    },
    stageHelp: function (subject, idx) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_stage_help', { p_token: api.session.token, p_subject: subject, p_idx: idx });
    },

    /* ---------- النقاط والترتيب والمتجر ---------- */
    myStats: function () {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_my_stats', { p_token: api.session.token });
    },
    leaderboard: function (period) {
      return rpc('tanwir_leaderboard', { p_period: period || 'week' });
    },
    rewardsList: function () { return rpc('tanwir_rewards_list', {}); },
    profilePublic: function (username) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_profile_public', { p_token: api.session.token, p_username: username });
    },
    badgesMap: function (names) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_badges_map', { p_token: api.session.token, p_names: names || [] });
    },
    profilePrivacyGet: function () {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_profile_privacy_get', { p_token: api.session.token });
    },
    profilePrivacySet: function (bio, showBio, showBadges, showBranch) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_profile_privacy_set', {
        p_token: api.session.token, p_bio: bio || '', p_show_bio: !!showBio,
        p_show_badges: !!showBadges, p_show_branch: !!showBranch
      });
    },
    adminDeleteAccount: function (username) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_admin_delete_account', { p_token: api.session.token, p_username: username });
    },
    shopList: function () {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_shop_list', { p_token: api.session.token });
    },
    shopBuy: function (rewardId, idem) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_shop_buy', { p_token: api.session.token, p_reward: rewardId, p_idem: idem });
    },
    shopHistory: function () {
      if (!api.session) return Promise.resolve([]);
      return rpc('tanwir_shop_history', { p_token: api.session.token });
    },
    perksMe: function () {
      if (!api.session) return Promise.resolve([]);
      return rpc('tanwir_perks_me', { p_token: api.session.token });
    },
    redeem: function (id) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_redeem', { p_token: api.session.token, p_reward: id });
    },
    myRedemptions: function () {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_my_redemptions', { p_token: api.session.token });
    },

    /* ---------- الدعوات ---------- */
    invite: function () {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_invite', { p_token: api.session.token });
    },

    board: function (period) {
      return rpc('tanwir_board', { p_period: period || 'week' });
    },

    submit: function (subject, chapter, total, correct, items) {
      if (!api.session || !api.session.token) return Promise.resolve({ guest: true });
      return rpc('tanwir_submit', {
        p_token: api.session.token, p_subject: subject, p_chapter: chapter, p_total: total, p_correct: correct,
        p_items: items || null
      });
    },

    configGet: function (key) {
      return rpc('tanwir_config_get', { p_key: key || 'rules' });
    },

    setConfig: function (key, value) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_admin_set_config', { p_token: api.session.token, p_key: key, p_value: value });
    },

    role: function () {
      if (!api.session) return Promise.resolve({ role: 'student' });
      return rpc('tanwir_role', { p_token: api.session.token });
    },

    setRole: function (username, role) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_admin_set_role', { p_token: api.session.token, p_username: username, p_role: role });
    },

    exams: function () {
      return rpc('tanwir_exams', {});
    },

    saveExam: function (e) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_admin_save_exam', {
        p_token: api.session.token, p_id: e.id || null, p_subject: e.subject, p_year: e.year,
        p_title: e.title || '', p_duration: e.duration || 60, p_marks: e.marks || 0, p_questions: e.questions || []
      });
    },

    deleteExam: function (id) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_admin_delete_exam', { p_token: api.session.token, p_id: id });
    },

    importantQ: function (subject) {
      return rpc('tanwir_questions_important', { p_subject: subject || null });
    },

    topics: function (subject, branch) {
      if (branch) return rpc('tanwir_topics_b', { p_branch: branch, p_subject: subject || null });
      return rpc('tanwir_topics', { p_subject: subject || null });
    },
    subsState: function () {
      return rpc('tanwir_subs_state', {});
    },
    plans: function () {
      return rpc('tanwir_plans_get', {});
    },
    planMe: function (token) {
      return rpc('tanwir_plan_me', { p_token: token });
    },
    adminSetSubs: function (token, enabled) {
      return rpc('tanwir_admin_set_subs', { p_token: token, p_enabled: !!enabled });
    },
    adminSetPlan: function (token, username, plan, days) {
      return rpc('tanwir_admin_set_plan', { p_token: token, p_username: username, p_plan: plan, p_days: days || 30 });
    },
    content: function (subject, branch) {
      if (branch) return rpc('tanwir_content_b', { p_branch: branch, p_subject: subject || null });
      return rpc('tanwir_content', { p_subject: subject || null });
    },

    materialsPublic: function () {
      return rpc('tanwir_materials_public', {});
    },

    branchMap: function () {
      return rpc('tanwir_branch_map', {}).catch(function () { return {}; });
    },

    log: function (action, target, detail) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_log', { p_token: api.session.token, p_action: action || '', p_target: target || '', p_detail: detail || null });
    },

    adminLog: function (limit) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_admin_log_list', { p_token: api.session.token, p_limit: limit || 100 });
    },

    adminSetPassword: function (username, hash, salt) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_admin_set_password', { p_token: api.session.token, p_username: username, p_hash: hash, p_salt: salt });
    },

    asstAdd: function (role, body) {
      if (!api.session || !api.session.token) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_asst_add', { p_token: api.session.token, p_role: role, p_body: body }).catch(function () { return { offline: true }; });
    },

    asstList: function (limit) {
      if (!api.session || !api.session.token) return Promise.resolve([]);
      return rpc('tanwir_asst_list', { p_token: api.session.token, p_limit: limit || 50 }).catch(function () { return []; });
    },

    logError: function (page, message, detail, ua) {
      var tok = (api.session && api.session.token) || null;
      return rpc('tanwir_log_error', { p_page: page || '', p_message: message || '', p_detail: detail || '', p_ua: ua || '', p_token: tok }).catch(function () { return { offline: true }; });
    },

    getMadhab: function () {
      if (!api.session || !api.session.token) return Promise.resolve('');
      return rpc('tanwir_get_madhab', { p_token: api.session.token });
    },

    setMadhab: function (token, m) {
      return rpc('tanwir_set_madhab', { p_token: token || '', p_madhab: m || 'hanafi' });
    },

    /* آخر دخول للطالب — بيتحدث مرة كل جلسة عشان لوحة المالك تعرف مين نشط */
    seen: function () {
      if (!api.session || !api.session.token) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_seen', { p_token: api.session.token }).catch(function () { return { offline: true }; });
    },

    ai: function (message, context, meta) {
      if (!api.session || !api.session.token) return Promise.resolve({ error: 'guest' });
      var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 25000) : null;
      return fetch(URL_BASE + '/functions/v1/tanwir_assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'apikey': ANON, 'Authorization': 'Bearer ' + ANON },
        body: JSON.stringify({ token: api.session.token, message: message, context: context || '',
          branch: (meta && meta.branch) || '', madhab: (meta && meta.madhab) || 'hanafi' }),
        signal: ctrl ? ctrl.signal : undefined
      }).then(function (r) {
        if (timer) clearTimeout(timer);
        return r.json().catch(function () { return {}; });
      }).catch(function () {
        if (timer) clearTimeout(timer);
        return { offline: true };
      });
    },

    hiddenSubjects: function () {
      return rpc('tanwir_hidden_list', {});
    },

    setSubjectHidden: function (subject, hidden) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_set_subject_hidden', { p_token: api.session.token, p_subject: subject, p_hidden: !!hidden });
    },

    claimAdmin: function (code) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_claim_admin', { p_token: api.session.token, p_code: code });
    },

    stats: function () {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_admin_stats', { p_token: api.session.token });
    },

    rate: function (subject, materialId, stars, comment) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_rate', {
        p_token: api.session.token, p_subject: subject, p_material: materialId || null,
        p_stars: stars, p_comment: comment || ''
      });
    },

    ratings: function (subject) {
      return rpc('tanwir_ratings_get', { p_subject: subject || null });
    },

    deleteRating: function (id) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_admin_delete_rating', { p_token: api.session.token, p_id: id });
    },

    publicCount: function () {
      return rpc('tanwir_public_count', {});
    },

    adminOverview: function () {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_admin_overview', { p_token: api.session.token });
    },

    saveQuestion: function (q) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_admin_save_question', {
        p_token: api.session.token, p_id: q.id || null, p_subject: q.subject, p_chapter: q.chapter,
        p_q: q.q, p_options: q.options, p_correct: q.correct, p_why: q.why || ''
      });
    },

    deleteQuestion: function (id) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_admin_delete_question', { p_token: api.session.token, p_id: id });
    },

    saveMaterial: function (m) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_admin_save_material', {
        p_token: api.session.token, p_id: m.id || null, p_subject: m.subject, p_chapter: m.chapter || '',
        p_title: m.title, p_url: m.url, p_type: m.type || 'note'
      });
    },

    deleteMaterial: function (id) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_admin_delete_material', { p_token: api.session.token, p_id: id });
    },

    /* ---------- صور الحسابات ---------- */
    uploadAvatar: function (blob, path) {
      var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 20000) : null;
      return fetch(URL_BASE + '/storage/v1/object/tanwir-avatars/' + path, {
        method: 'POST',
        headers: {
          'apikey': ANON,
          'Authorization': 'Bearer ' + ANON,
          'Content-Type': blob.type || 'image/webp',
          'cache-control': 'public, max-age=31536000'
        },
        body: blob,
        signal: ctrl ? ctrl.signal : undefined
      }).then(function (r) {
        if (timer) clearTimeout(timer);
        if (!r.ok) return r.text().then(function (t) { throw new Error('upload ' + r.status + ' ' + t.slice(0, 100)); });
        return { url: URL_BASE + '/storage/v1/object/public/tanwir-avatars/' + path };
      }).catch(function (err) {
        if (timer) clearTimeout(timer);
        return { error: String(err && err.message || err) };
      });
    },

    setAvatar: function (url) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_set_avatar', { p_token: api.session.token, p_url: url });
    },

    clearAvatar: function (username) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_admin_clear_avatar', { p_token: api.session.token, p_username: username });
    },

    /* ---------- الشات ---------- */
    chatState: function () { return rpc('tanwir_chat_open', {}); },

    dmThreads: function () {
      if (!api.session) return Promise.resolve([]);
      return rpc('tanwir_dm_threads', { p_token: api.session.token });
    },
    dmDelivered: function (peer) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_dm_delivered', { p_token: api.session.token, p_peer: peer });
    },
    pollCreate: function (kind, question, options, refId) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_poll_create', { p_token: api.session.token, p_kind: kind, p_question: question, p_options: options, p_ref: refId || null });
    },
    pollVote: function (id, choice) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_poll_vote', { p_token: api.session.token, p_poll: id, p_choice: choice });
    },
    pollClose: function (id) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_poll_close', { p_token: api.session.token, p_poll: id });
    },
    pollsGet: function (ids) {
      if (!api.session) return Promise.resolve([]);
      return rpc('tanwir_polls_get', { p_token: api.session.token, p_ids: ids || [] });
    },
    dmTicks: function (peer) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_dm_ticks', { p_token: api.session.token, p_peer: peer });
    },
    dmThread: function (peer, since) {
      if (!api.session) return Promise.resolve([]);
      return rpc('tanwir_dm_thread', { p_token: api.session.token, p_peer: peer, p_since: since || 0 });
    },
    chatMark: function (lastId) {
      if (!api.session || !api.session.token) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_chat_mark', { p_token: api.session.token, p_last_id: lastId || 0 }).catch(function () { return { offline: true }; });
    },

    chatUnread: function () {
      if (!api.session || !api.session.token) return Promise.resolve({ n: 0 });
      return rpc('tanwir_chat_unread', { p_token: api.session.token }).catch(function () { return { n: 0 }; });
    },

    dmUnread: function () {
      if (!api.session) return Promise.resolve([]);
      return rpc('tanwir_dm_unread', { p_token: api.session.token });
    },
    dmMark: function (peer) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_dm_mark', { p_token: api.session.token, p_peer: peer });
    },
    supportList: function () {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_support_list', { p_token: api.session.token });
    },
    supportSet: function (student, status) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_support_set', { p_token: api.session.token, p_student: student, p_status: status });
    },

    typingSet: function (scope) {
      if (!api.session) return Promise.resolve({ ok: false });
      return rpc('tanwir_typing_set', { p_token: api.session.token, p_scope: scope || 'public' });
    },
    typingGet: function (scope) {
      if (!api.session) return Promise.resolve([]);
      return rpc('tanwir_typing_get', { p_token: api.session.token, p_scope: scope || 'public' });
    },

    dmSend: function (peer, body, file, replyTo) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      var b = { p_token: api.session.token, p_to: peer, p_body: body || '', p_reply_to: replyTo || null };
      if (file && file.path) { b.p_file_path = file.path; b.p_file_name = file.name || ''; b.p_file_type = file.type || ''; b.p_file_size = file.size || null; }
      if (!b.p_file_path) { b.p_file_path = null; b.p_file_name = null; b.p_file_type = null; b.p_file_size = null; }
      return rpc(replyTo ? 'tanwir_dm_send2' : 'tanwir_dm_send', b);
    },

    chatReact: function (id, emoji) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_chat_react', { p_token: api.session.token, p_id: id, p_emoji: emoji });
    },

    dmReact: function (id, emoji) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_dm_react', { p_token: api.session.token, p_id: id, p_emoji: emoji });
    },

    chatReaders: function () {
      return rpc('tanwir_chat_readers', {});
    },
    chatList: function (since) {
      return rpc('tanwir_chat_list', { p_since: since || 0, p_token: (api.session && api.session.token) || null });
    },

    chatUpload: function (blob, path) {
      var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 45000) : null;
      return fetch(URL_BASE + '/storage/v1/object/tanwir-chat/' + path, {
        method: 'POST',
        headers: {
          'apikey': ANON,
          'Authorization': 'Bearer ' + ANON,
          'Content-Type': blob.type || 'application/octet-stream'
        },
        body: blob,
        signal: ctrl ? ctrl.signal : undefined
      }).then(function (r) {
        if (timer) clearTimeout(timer);
        if (!r.ok) return r.text().then(function (t) { throw new Error('upload ' + r.status + ' ' + t.slice(0, 120)); });
        return { url: URL_BASE + '/storage/v1/object/public/tanwir-chat/' + path, path: path };
      }).catch(function (err) {
        if (timer) clearTimeout(timer);
        return { error: String(err && err.message || err) };
      });
    },

    chatSend: function (body, file, replyTo) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      var f = file || {};
      return rpc('tanwir_chat_send', {
        p_token: api.session.token, p_body: body || '',
        p_file_path: f.path || null, p_file_name: f.name || null,
        p_file_type: f.type || null, p_file_size: f.size || null,
        p_reply_to: replyTo || null
      });
    },

    chatEdit: function (id, body) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_chat_edit', { p_token: api.session.token, p_id: id, p_body: body || '' });
    },
    chatDeleteMine: function (id) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_chat_delete', { p_token: api.session.token, p_id: id });
    },
    chatForward: function (id, target) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_chat_forward', { p_token: api.session.token, p_id: id, p_target: target || 'public' });
    },
    dmEdit: function (id, body) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_dm_edit', { p_token: api.session.token, p_id: id, p_body: body || '' });
    },
    dmDelete: function (id) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_dm_delete', { p_token: api.session.token, p_id: id });
    },

    chatDelete: function (id) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_admin_chat_delete', { p_token: api.session.token, p_id: id });
    },

    chatToggle: function (open) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_admin_chat_toggle', { p_token: api.session.token, p_open: !!open });
    },

    banUser: function (username, ban) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_admin_ban', { p_token: api.session.token, p_username: username, p_ban: !!ban });
    }
  };

  api.baseUrl = URL_BASE;
  window.TanwirDB = api;
})();
    });
  }

  /* ---------- تشفير كلمة السر (PBKDF2 في المتصفح) ---------- */
  function hex(buf) {
    return Array.prototype.map.call(new Uint8Array(buf), function (b) {
      return ('0' + b.toString(16)).slice(-2);
    }).join('');
  }
  function rand(n) {
    var a = new Uint8Array(n);
    (window.crypto || window.msCrypto).getRandomValues(a);
    return hex(a.buffer);
  }
  function hash(password, salt) {
    var enc = new TextEncoder();
    if (!window.crypto || !window.crypto.subtle) return Promise.resolve('plain:' + salt + ':' + password);
    return window.crypto.subtle.importKey('raw', enc.encode(password), { name: 'PBKDF2' }, false, ['deriveBits'])
      .then(function (key) {
        return window.crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode(salt), iterations: 60000, hash: 'SHA-256' }, key, 256);
      })
      .then(hex);
  }

  /* ---------- الجلسة ---------- */
  var SESSION_KEY = 'tanwir.session.v1';

  function saveSession(s) {
    try { localStorage.setItem(SESSION_KEY, JSON.stringify(s)); } catch (e) {}
    /* علامة إن الجهاز ده دخل بحساب قبل كده — بتفرق في إن أي تبويب يفتح افتراضيًا */
    try { localStorage.setItem('tanwir.hadSession', '1'); } catch (e) {}
  }
  function readSession() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch (e) { return null; }
  }
  function clearSession() {
    try { localStorage.removeItem(SESSION_KEY); } catch (e) {}
  }

  var api = {
    isLive: true,
    session: readSession(),

    hash: hash,
    rand: rand,

    signup: function (username, password, display, branch) {
      var salt = rand(12);
      return hash(password, salt).then(function (h) {
        return rpc('tanwir_signup', {
          p_username: username, p_display: display, p_branch: branch, p_hash: h, p_salt: salt
        });
      }).then(function (res) {
        if (res && res.token) { api.session = res; saveSession(res); }
        return res;
      });
    },

    login: function (username, password) {
      /* محتاجين الـ salt: بنجيبه من دالة مساعدة عبر محاولة دخول بكلمة السر؟ */
      /* الحل: نخزّن الـ salt محليًا عند التسجيل على نفس الجهاز، ولو مش موجود نطلب من السيرفر salt */
      return rpc('tanwir_salt', { p_username: username }).then(function (s) {
        if (!s || s.offline) return s;
        if (!s.salt) return { error: 'no_user' };
        return hash(password, s.salt).then(function (h) {
          return rpc('tanwir_login', { p_username: username, p_hash: h });
        });
      }).then(function (res) {
        if (res && res.token) { api.session = res; saveSession(res); }
        return res;
      });
    },

    logout: function () { api.session = null; clearSession(); },

    me: function () {
      if (!api.session || !api.session.token) return Promise.resolve({ guest: true });
      return rpc('tanwir_me', { p_token: api.session.token });
    },

    signup3: function (username, password, display, branch, ref, device, code) {
      var salt = rand(12);
      /* كود الاسترجاع بيتعمله hash بملح ثابت مربوط باسم المستخدم، عشان السيرفر يقدر يطابقه بعدين */
      var csalt = 'rec|' + String(username || '').toLowerCase();
      return Promise.all([hash(password, salt), hash(code || '', csalt)]).then(function (hs) {
        return rpc('tanwir_signup3', {
          p_username: username, p_display: display, p_branch: branch, p_hash: hs[0], p_salt: salt,
          p_ref: ref || null, p_device: device || null, p_rec_hash: hs[1], p_rec_salt: csalt
        });
      }).then(function (res) {
        if (res && res.token) { api.session = res; saveSession(res); }
        return res;
      });
    },

    resetPassword: function (username, code, newPass) {
      var salt = rand(12);
      var csalt = 'rec|' + String(username || '').toLowerCase();
      return Promise.all([hash(newPass, salt), hash(code || '', csalt)]).then(function (hs) {
        return rpc('tanwir_reset_password', { p_username: username, p_code_hash: hs[1], p_new_hash: hs[0], p_new_salt: salt });
      }).then(function (res) {
        if (res && res.token) { api.session = res; saveSession(res); }
        return res;
      });

    },

    adminNewRecovery: function (username, codeHash, codeSalt) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_admin_new_recovery', { p_token: api.session.token, p_username: username, p_code_hash: codeHash, p_code_salt: codeSalt });
    },

    signup2: function (username, password, display, branch, ref, device) {
      var salt = rand(12);
      return hash(password, salt).then(function (h) {
        return rpc('tanwir_signup2', {
          p_username: username, p_display: display, p_branch: branch, p_hash: h, p_salt: salt,
          p_ref: ref || null, p_device: device || null
        });
      }).then(function (res) {
        if (res && res.token) { api.session = res; saveSession(res); }
        return res;
      });
    },

    /* ---------- المراحل ---------- */
    stages: function () {
      return rpc('tanwir_stages_get', { p_token: (api.session && api.session.token) || null });
    },
    aiGrade: function (image, question, modelAnswer) {
      if (!api.session || !api.session.token) return Promise.resolve({ error: 'guest' });
      var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 60000) : null;
      return fetch(URL_BASE + '/functions/v1/tanwir_assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'apikey': ANON, 'Authorization': 'Bearer ' + ANON },
        body: JSON.stringify({ token: api.session.token, mode: 'grade', message: question || 'تصحيح إجابة مقالية', image: image, question: question || '', model_answer: modelAnswer || '' }),
        signal: ctrl ? ctrl.signal : undefined
      }).then(function (r) {
        if (timer) clearTimeout(timer);
        return r.json().catch(function () { return {}; });
      }).catch(function () {
        if (timer) clearTimeout(timer);
        return { offline: true };
      });
    },

    attemptGet: function (kind, key) {
      if (!api.session || !api.session.token) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_attempt_get', { p_token: api.session.token, p_kind: kind, p_key: key });
    },
    attemptSave: function (kind, key, payload) {
      if (!api.session || !api.session.token) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_attempt_save', { p_token: api.session.token, p_kind: kind, p_key: key, p_payload: payload || {} });
    },
    attemptClear: function (kind, key) {
      if (!api.session || !api.session.token) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_attempt_clear', { p_token: api.session.token, p_kind: kind, p_key: key });
    },

    stageStart: function (subject, idx) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_stage_start', { p_token: api.session.token, p_subject: subject, p_idx: idx });
    },
    stageSubmit: function (subject, idx, answers, essays) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_stage_submit', { p_token: api.session.token, p_subject: subject, p_idx: idx, p_answers: answers || {}, p_essays: essays || {} });
    },
    stageHelp: function (subject, idx) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_stage_help', { p_token: api.session.token, p_subject: subject, p_idx: idx });
    },

    /* ---------- النقاط والترتيب والمتجر ---------- */
    myStats: function () {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_my_stats', { p_token: api.session.token });
    },
    leaderboard: function (period) {
      return rpc('tanwir_leaderboard', { p_period: period || 'week' });
    },
    rewardsList: function () { return rpc('tanwir_rewards_list', {}); },
    profilePublic: function (username) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_profile_public', { p_token: api.session.token, p_username: username });
    },
    badgesMap: function (names) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_badges_map', { p_token: api.session.token, p_names: names || [] });
    },
    profilePrivacyGet: function () {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_profile_privacy_get', { p_token: api.session.token });
    },
    profilePrivacySet: function (bio, showBio, showBadges, showBranch) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_profile_privacy_set', {
        p_token: api.session.token, p_bio: bio || '', p_show_bio: !!showBio,
        p_show_badges: !!showBadges, p_show_branch: !!showBranch
      });
    },
    adminDeleteAccount: function (username) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_admin_delete_account', { p_token: api.session.token, p_username: username });
    },
    shopList: function () {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_shop_list', { p_token: api.session.token });
    },
    shopBuy: function (rewardId, idem) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_shop_buy', { p_token: api.session.token, p_reward: rewardId, p_idem: idem });
    },
    shopHistory: function () {
      if (!api.session) return Promise.resolve([]);
      return rpc('tanwir_shop_history', { p_token: api.session.token });
    },
    perksMe: function () {
      if (!api.session) return Promise.resolve([]);
      return rpc('tanwir_perks_me', { p_token: api.session.token });
    },
    redeem: function (id) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_redeem', { p_token: api.session.token, p_reward: id });
    },
    myRedemptions: function () {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_my_redemptions', { p_token: api.session.token });
    },

    /* ---------- الدعوات ---------- */
    invite: function () {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_invite', { p_token: api.session.token });
    },

    board: function (period) {
      return rpc('tanwir_board', { p_period: period || 'week' });
    },

    submit: function (subject, chapter, total, correct, items) {
      if (!api.session || !api.session.token) return Promise.resolve({ guest: true });
      return rpc('tanwir_submit', {
        p_token: api.session.token, p_subject: subject, p_chapter: chapter, p_total: total, p_correct: correct,
        p_items: items || null
      });
    },

    configGet: function (key) {
      return rpc('tanwir_config_get', { p_key: key || 'rules' });
    },

    setConfig: function (key, value) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_admin_set_config', { p_token: api.session.token, p_key: key, p_value: value });
    },

    role: function () {
      if (!api.session) return Promise.resolve({ role: 'student' });
      return rpc('tanwir_role', { p_token: api.session.token });
    },

    setRole: function (username, role) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_admin_set_role', { p_token: api.session.token, p_username: username, p_role: role });
    },

    exams: function () {
      return rpc('tanwir_exams', {});
    },

    saveExam: function (e) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_admin_save_exam', {
        p_token: api.session.token, p_id: e.id || null, p_subject: e.subject, p_year: e.year,
        p_title: e.title || '', p_duration: e.duration || 60, p_marks: e.marks || 0, p_questions: e.questions || []
      });
    },

    deleteExam: function (id) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_admin_delete_exam', { p_token: api.session.token, p_id: id });
    },

    importantQ: function (subject) {
      return rpc('tanwir_questions_important', { p_subject: subject || null });
    },

    topics: function (subject, branch) {
      if (branch) return rpc('tanwir_topics_b', { p_branch: branch, p_subject: subject || null });
      return rpc('tanwir_topics', { p_subject: subject || null });
    },
    subsState: function () {
      return rpc('tanwir_subs_state', {});
    },
    plans: function () {
      return rpc('tanwir_plans_get', {});
    },
    planMe: function (token) {
      return rpc('tanwir_plan_me', { p_token: token });
    },
    adminSetSubs: function (token, enabled) {
      return rpc('tanwir_admin_set_subs', { p_token: token, p_enabled: !!enabled });
    },
    adminSetPlan: function (token, username, plan, days) {
      return rpc('tanwir_admin_set_plan', { p_token: token, p_username: username, p_plan: plan, p_days: days || 30 });
    },
    content: function (subject, branch) {
      if (branch) return rpc('tanwir_content_b', { p_branch: branch, p_subject: subject || null });
      return rpc('tanwir_content', { p_subject: subject || null });
    },

    branchMap: function () {
      return rpc('tanwir_branch_map', {}).catch(function () { return {}; });
    },

    log: function (action, target, detail) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_log', { p_token: api.session.token, p_action: action || '', p_target: target || '', p_detail: detail || null });
    },

    adminLog: function (limit) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_admin_log_list', { p_token: api.session.token, p_limit: limit || 100 });
    },

    adminSetPassword: function (username, hash, salt) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_admin_set_password', { p_token: api.session.token, p_username: username, p_hash: hash, p_salt: salt });
    },

    asstAdd: function (role, body) {
      if (!api.session || !api.session.token) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_asst_add', { p_token: api.session.token, p_role: role, p_body: body }).catch(function () { return { offline: true }; });
    },

    asstList: function (limit) {
      if (!api.session || !api.session.token) return Promise.resolve([]);
      return rpc('tanwir_asst_list', { p_token: api.session.token, p_limit: limit || 50 }).catch(function () { return []; });
    },

    logError: function (page, message, detail, ua) {
      var tok = (api.session && api.session.token) || null;
      return rpc('tanwir_log_error', { p_page: page || '', p_message: message || '', p_detail: detail || '', p_ua: ua || '', p_token: tok }).catch(function () { return { offline: true }; });
    },

    getMadhab: function () {
      if (!api.session || !api.session.token) return Promise.resolve('');
      return rpc('tanwir_get_madhab', { p_token: api.session.token });
    },

    setMadhab: function (token, m) {
      return rpc('tanwir_set_madhab', { p_token: token || '', p_madhab: m || 'hanafi' });
    },

    /* آخر دخول للطالب — بيتحدث مرة كل جلسة عشان لوحة المالك تعرف مين نشط */
    seen: function () {
      if (!api.session || !api.session.token) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_seen', { p_token: api.session.token }).catch(function () { return { offline: true }; });
    },

    ai: function (message, context, meta) {
      if (!api.session || !api.session.token) return Promise.resolve({ error: 'guest' });
      var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 25000) : null;
      return fetch(URL_BASE + '/functions/v1/tanwir_assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'apikey': ANON, 'Authorization': 'Bearer ' + ANON },
        body: JSON.stringify({ token: api.session.token, message: message, context: context || '',
          branch: (meta && meta.branch) || '', madhab: (meta && meta.madhab) || 'hanafi' }),
        signal: ctrl ? ctrl.signal : undefined
      }).then(function (r) {
        if (timer) clearTimeout(timer);
        return r.json().catch(function () { return {}; });
      }).catch(function () {
        if (timer) clearTimeout(timer);
        return { offline: true };
      });
    },

    hiddenSubjects: function () {
      return rpc('tanwir_hidden_list', {});
    },

    setSubjectHidden: function (subject, hidden) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_set_subject_hidden', { p_token: api.session.token, p_subject: subject, p_hidden: !!hidden });
    },

    claimAdmin: function (code) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_claim_admin', { p_token: api.session.token, p_code: code });
    },

    stats: function () {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_admin_stats', { p_token: api.session.token });
    },

    rate: function (subject, materialId, stars, comment) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_rate', {
        p_token: api.session.token, p_subject: subject, p_material: materialId || null,
        p_stars: stars, p_comment: comment || ''
      });
    },

    ratings: function (subject) {
      return rpc('tanwir_ratings_get', { p_subject: subject || null });
    },

    deleteRating: function (id) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_admin_delete_rating', { p_token: api.session.token, p_id: id });
    },

    publicCount: function () {
      return rpc('tanwir_public_count', {});
    },

    adminOverview: function () {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_admin_overview', { p_token: api.session.token });
    },

    saveQuestion: function (q) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_admin_save_question', {
        p_token: api.session.token, p_id: q.id || null, p_subject: q.subject, p_chapter: q.chapter,
        p_q: q.q, p_options: q.options, p_correct: q.correct, p_why: q.why || ''
      });
    },

    deleteQuestion: function (id) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_admin_delete_question', { p_token: api.session.token, p_id: id });
    },

    saveMaterial: function (m) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_admin_save_material', {
        p_token: api.session.token, p_id: m.id || null, p_subject: m.subject, p_chapter: m.chapter || '',
        p_title: m.title, p_url: m.url, p_type: m.type || 'note'
      });
    },

    deleteMaterial: function (id) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_admin_delete_material', { p_token: api.session.token, p_id: id });
    },

    /* ---------- صور الحسابات ---------- */
    uploadAvatar: function (blob, path) {
      var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 20000) : null;
      return fetch(URL_BASE + '/storage/v1/object/tanwir-avatars/' + path, {
        method: 'POST',
        headers: {
          'apikey': ANON,
          'Authorization': 'Bearer ' + ANON,
          'Content-Type': blob.type || 'image/webp',
          'cache-control': 'public, max-age=31536000'
        },
        body: blob,
        signal: ctrl ? ctrl.signal : undefined
      }).then(function (r) {
        if (timer) clearTimeout(timer);
        if (!r.ok) return r.text().then(function (t) { throw new Error('upload ' + r.status + ' ' + t.slice(0, 100)); });
        return { url: URL_BASE + '/storage/v1/object/public/tanwir-avatars/' + path };
      }).catch(function (err) {
        if (timer) clearTimeout(timer);
        return { error: String(err && err.message || err) };
      });
    },

    setAvatar: function (url) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_set_avatar', { p_token: api.session.token, p_url: url });
    },

    clearAvatar: function (username) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_admin_clear_avatar', { p_token: api.session.token, p_username: username });
    },

    /* ---------- الشات ---------- */
    chatState: function () { return rpc('tanwir_chat_open', {}); },

    dmThreads: function () {
      if (!api.session) return Promise.resolve([]);
      return rpc('tanwir_dm_threads', { p_token: api.session.token });
    },
    dmDelivered: function (peer) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_dm_delivered', { p_token: api.session.token, p_peer: peer });
    },
    pollCreate: function (kind, question, options, refId) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_poll_create', { p_token: api.session.token, p_kind: kind, p_question: question, p_options: options, p_ref: refId || null });
    },
    pollVote: function (id, choice) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_poll_vote', { p_token: api.session.token, p_poll: id, p_choice: choice });
    },
    pollClose: function (id) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_poll_close', { p_token: api.session.token, p_poll: id });
    },
    pollsGet: function (ids) {
      if (!api.session) return Promise.resolve([]);
      return rpc('tanwir_polls_get', { p_token: api.session.token, p_ids: ids || [] });
    },
    dmTicks: function (peer) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_dm_ticks', { p_token: api.session.token, p_peer: peer });
    },
    dmThread: function (peer, since) {
      if (!api.session) return Promise.resolve([]);
      return rpc('tanwir_dm_thread', { p_token: api.session.token, p_peer: peer, p_since: since || 0 });
    },
    chatMark: function (lastId) {
      if (!api.session || !api.session.token) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_chat_mark', { p_token: api.session.token, p_last_id: lastId || 0 }).catch(function () { return { offline: true }; });
    },

    chatUnread: function () {
      if (!api.session || !api.session.token) return Promise.resolve({ n: 0 });
      return rpc('tanwir_chat_unread', { p_token: api.session.token }).catch(function () { return { n: 0 }; });
    },

    dmUnread: function () {
      if (!api.session) return Promise.resolve([]);
      return rpc('tanwir_dm_unread', { p_token: api.session.token });
    },
    dmMark: function (peer) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_dm_mark', { p_token: api.session.token, p_peer: peer });
    },
    supportList: function () {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_support_list', { p_token: api.session.token });
    },
    supportSet: function (student, status) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_support_set', { p_token: api.session.token, p_student: student, p_status: status });
    },

    typingSet: function (scope) {
      if (!api.session) return Promise.resolve({ ok: false });
      return rpc('tanwir_typing_set', { p_token: api.session.token, p_scope: scope || 'public' });
    },
    typingGet: function (scope) {
      if (!api.session) return Promise.resolve([]);
      return rpc('tanwir_typing_get', { p_token: api.session.token, p_scope: scope || 'public' });
    },

    dmSend: function (peer, body, file, replyTo) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      var b = { p_token: api.session.token, p_to: peer, p_body: body || '', p_reply_to: replyTo || null };
      if (file && file.path) { b.p_file_path = file.path; b.p_file_name = file.name || ''; b.p_file_type = file.type || ''; b.p_file_size = file.size || null; }
      if (!b.p_file_path) { b.p_file_path = null; b.p_file_name = null; b.p_file_type = null; b.p_file_size = null; }
      return rpc(replyTo ? 'tanwir_dm_send2' : 'tanwir_dm_send', b);
    },

    chatReact: function (id, emoji) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_chat_react', { p_token: api.session.token, p_id: id, p_emoji: emoji });
    },

    dmReact: function (id, emoji) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_dm_react', { p_token: api.session.token, p_id: id, p_emoji: emoji });
    },

    chatReaders: function () {
      return rpc('tanwir_chat_readers', {});
    },
    chatList: function (since) {
      return rpc('tanwir_chat_list', { p_since: since || 0, p_token: (api.session && api.session.token) || null });
    },

    chatUpload: function (blob, path) {
      var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 45000) : null;
      return fetch(URL_BASE + '/storage/v1/object/tanwir-chat/' + path, {
        method: 'POST',
        headers: {
          'apikey': ANON,
          'Authorization': 'Bearer ' + ANON,
          'Content-Type': blob.type || 'application/octet-stream'
        },
        body: blob,
        signal: ctrl ? ctrl.signal : undefined
      }).then(function (r) {
        if (timer) clearTimeout(timer);
        if (!r.ok) return r.text().then(function (t) { throw new Error('upload ' + r.status + ' ' + t.slice(0, 120)); });
        return { url: URL_BASE + '/storage/v1/object/public/tanwir-chat/' + path, path: path };
      }).catch(function (err) {
        if (timer) clearTimeout(timer);
        return { error: String(err && err.message || err) };
      });
    },

    chatSend: function (body, file, replyTo) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      var f = file || {};
      return rpc('tanwir_chat_send', {
        p_token: api.session.token, p_body: body || '',
        p_file_path: f.path || null, p_file_name: f.name || null,
        p_file_type: f.type || null, p_file_size: f.size || null,
        p_reply_to: replyTo || null
      });
    },

    chatEdit: function (id, body) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_chat_edit', { p_token: api.session.token, p_id: id, p_body: body || '' });
    },
    chatDeleteMine: function (id) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_chat_delete', { p_token: api.session.token, p_id: id });
    },
    chatForward: function (id, target) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_chat_forward', { p_token: api.session.token, p_id: id, p_target: target || 'public' });
    },
    dmEdit: function (id, body) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_dm_edit', { p_token: api.session.token, p_id: id, p_body: body || '' });
    },
    dmDelete: function (id) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_dm_delete', { p_token: api.session.token, p_id: id });
    },

    chatDelete: function (id) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_admin_chat_delete', { p_token: api.session.token, p_id: id });
    },

    chatToggle: function (open) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_admin_chat_toggle', { p_token: api.session.token, p_open: !!open });
    },

    banUser: function (username, ban) {
      if (!api.session) return Promise.resolve({ error: 'guest' });
      return rpc('tanwir_admin_ban', { p_token: api.session.token, p_username: username, p_ban: !!ban });
    }
  };

  api.baseUrl = URL_BASE;
  window.TanwirDB = api;
})();

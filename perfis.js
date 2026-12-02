/* Perfis compartilhados entre o Planejador financeiro e o Planner.
   Cada perfil guarda os dados em chaves próprias (chave@idDoPerfil), então nada se mistura.
   Os dados ficam só neste aparelho/navegador. O PIN é uma trava de privacidade, não criptografia. */
(function () {
  var LS = (function () { try { localStorage.setItem('__t', '1'); localStorage.removeItem('__t'); return localStorage; } catch (e) { var m = {}; return { getItem: function (k) { return k in m ? m[k] : null; }, setItem: function (k, v) { m[k] = String(v); }, removeItem: function (k) { delete m[k]; }, key: function (i) { return Object.keys(m)[i]; }, get length() { return Object.keys(m).length; } }; } })();
  var SS = (function () { try { return sessionStorage; } catch (e) { return LS; } })();
  var L = 'perfis:lista', A = 'perfis:atual';
  var ANTIGAS = ['planfin-ios-v1', 'planfin-ios-key', 'planner-inteligente'];
  function lista() { try { return JSON.parse(LS.getItem(L)) || []; } catch (e) { return []; } }
  function salvar(l) { LS.setItem(L, JSON.stringify(l)); }
  function novoId() { return 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  // Primeira vez: cria o perfil "Principal" e move para ele os dados que já existiam.
  var ps = lista();
  if (!ps.length) {
    var p = { id: novoId(), nome: 'Principal', pin: '' };
    ANTIGAS.forEach(function (k) { var v = LS.getItem(k); if (v !== null) { LS.setItem(k + '@' + p.id, v); LS.removeItem(k); } });
    ps = [p]; salvar(ps); LS.setItem(A, p.id);
  }
  var atual = ps.filter(function (x) { return x.id === LS.getItem(A); })[0] || ps[0];
  LS.setItem(A, atual.id);

  async function hash(t) {
    try { var b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('perfis|' + t)); return Array.from(new Uint8Array(b)).map(function (x) { return x.toString(16).padStart(2, '0'); }).join(''); }
    catch (e) { var h = 0; for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0; return 'f' + h; }
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var css = '#pf-ov{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center;font:16px/1.45 -apple-system,BlinkMacSystemFont,system-ui,sans-serif;color:#111}' +
    '#pf-ov.lock{background:#fff;align-items:center}' +
    '#pf-box{background:#fff;width:100%;max-width:460px;max-height:90dvh;overflow:auto;padding:22px 18px calc(env(safe-area-inset-bottom,0px) + 22px);border-radius:18px 18px 0 0}' +
    '@media(min-width:600px){#pf-ov{align-items:center}#pf-box{border-radius:18px}}' +
    '#pf-box h2{margin:0 0 4px;font-size:24px;font-weight:600}#pf-box p.s{margin:0 0 16px;color:#777;font-size:14px}' +
    '.pf-l{list-style:none;margin:0 0 16px;padding:0}.pf-l li{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid #eee}' +
    '.pf-av{flex:none;width:40px;height:40px;border-radius:50%;background:#111;color:#fff;display:grid;place-items:center;font-weight:600}' +
    '.pf-l li.on .pf-av{box-shadow:0 0 0 3px #fff,0 0 0 5px #111}.pf-n{flex:1;min-width:0}.pf-n b{display:block;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pf-n small{color:#777}' +
    '.pf-b{font:inherit;font-size:15px;min-height:44px;padding:0 14px;border:1px solid #ddd;background:#fff;color:#111;border-radius:12px;cursor:pointer}' +
    '.pf-b.p{background:#111;color:#fff;border-color:#111}.pf-b.d{color:#b00020;border-color:#f0c4cb}.pf-row{display:flex;gap:8px;flex-wrap:wrap}' +
    '#pf-box input{font:inherit;font-size:16px;width:100%;min-height:46px;padding:10px 12px;border:1px solid #ddd;border-radius:12px;margin:6px 0 12px;-webkit-appearance:none;background:#fff;color:#111}' +
    '#pf-box label{font-size:14px;color:#555}.pf-err{color:#b00020;font-size:14px;min-height:20px}';
  function travado() { return !!(atual.pin && !SS.getItem('perfis:ok:' + atual.id)); }
  function ov(lock) {
    fechar(); lock = lock || travado();
    var st = document.createElement('style'); st.id = 'pf-css'; st.textContent = css; document.head.appendChild(st);
    var o = document.createElement('div'); o.id = 'pf-ov'; if (lock) o.className = 'lock';
    o.innerHTML = '<div id="pf-box" role="dialog" aria-modal="true"></div>';
    if (!lock) o.addEventListener('click', function (e) { if (e.target === o) fechar(); });
    document.body.appendChild(o); return o.firstChild;
  }
  function fechar() { var o = document.getElementById('pf-ov'); if (o) o.remove(); }
  function ini(n) { return esc((n || '?').trim().charAt(0).toUpperCase()); }

  function trocar(id) { LS.setItem(A, id); location.reload(); }

  function pedirPin(p, ok, lock) {
    var b = ov(lock);
    b.innerHTML = '<h2>' + esc(p.nome) + '</h2><p class="s">Digite o PIN deste perfil.</p>' +
      '<input id="pf-pin" type="password" inputmode="numeric" autocomplete="off" maxlength="8" aria-label="PIN"><div class="pf-err" id="pf-e"></div>' +
      '<div class="pf-row"><button class="pf-b p" id="pf-ok">Entrar</button>' + (lock ? '<button class="pf-b" id="pf-ou">Outro perfil</button>' : '<button class="pf-b" id="pf-c">Cancelar</button>') + '</div>';
    var i = b.querySelector('#pf-pin'); setTimeout(function () { i.focus(); }, 50);
    async function go() { if ((await hash(i.value)) === p.pin) { SS.setItem('perfis:ok:' + p.id, '1'); ok(); } else { b.querySelector('#pf-e').textContent = 'PIN incorreto.'; i.value = ''; i.focus(); } }
    b.querySelector('#pf-ok').onclick = go; i.onkeydown = function (e) { if (e.key === 'Enter') go(); };
    var c = b.querySelector('#pf-c'); if (c) c.onclick = function () { abrir(); };
    var ou = b.querySelector('#pf-ou'); if (ou) ou.onclick = function () { abrir(true); };
  }

  function abrir(lock) {
    var l = lista(), b = ov(lock === true);
    b.innerHTML = '<h2>Perfis</h2><p class="s">Cada perfil tem seu próprio planejador financeiro e planner. Os dados não se misturam.</p>' +
      '<ul class="pf-l">' + l.map(function (p) {
        return '<li class="' + (p.id === atual.id ? 'on' : '') + '"><span class="pf-av">' + ini(p.nome) + '</span><span class="pf-n"><b>' + esc(p.nome) + '</b><small>' + (p.id === atual.id ? 'Em uso' : 'Toque em Entrar para usar') + (p.pin ? ' · com PIN' : '') + '</small></span>' +
          (p.id === atual.id ? (travado() ? '' : '<button class="pf-b" data-ed="' + p.id + '">Editar</button>') : '<button class="pf-b p" data-go="' + p.id + '">Entrar</button>') + '</li>';
      }).join('') + '</ul><div class="pf-row"><button class="pf-b p" id="pf-new">+ Novo perfil</button>' + (lock === true || travado() ? '' : '<button class="pf-b" id="pf-x">Fechar</button>') + '</div>';
    b.onclick = function (e) {
      var t = e.target.closest('button'); if (!t) return;
      if (t.dataset.go) { var p = l.filter(function (x) { return x.id === t.dataset.go; })[0]; if (p.pin && !SS.getItem('perfis:ok:' + p.id)) pedirPin(p, function () { trocar(p.id); }); else trocar(p.id); }
      if (t.dataset.ed) editar(t.dataset.ed);
      if (t.id === 'pf-new') editar(null);
      if (t.id === 'pf-x') fechar();
    };
  }

  function editar(id) {
    var l = lista(), p = l.filter(function (x) { return x.id === id; })[0];
    var b = ov(false);
    b.innerHTML = '<h2>' + (p ? 'Editar perfil' : 'Novo perfil') + '</h2><p class="s">' + (p ? '' : 'Começa vazio, sem dados de outros perfis.') + '</p>' +
      '<label>Nome<input id="pf-nm" maxlength="30" value="' + esc(p ? p.nome : '') + '" placeholder="Ex.: Marco, Ana, Trabalho"></label>' +
      '<label>PIN (opcional, 4 a 8 números)' + (p && p.pin ? ' — deixe em branco para manter' : '') + '<input id="pf-pn" type="password" inputmode="numeric" maxlength="8" autocomplete="new-password"></label>' +
      (p && p.pin ? '<label style="display:flex;gap:8px;align-items:center;margin-bottom:12px"><input type="checkbox" id="pf-rm" style="width:20px;min-height:0;margin:0">Remover PIN</label>' : '') +
      '<div class="pf-err" id="pf-e"></div><div class="pf-row"><button class="pf-b p" id="pf-sv">Salvar</button><button class="pf-b" id="pf-c">Voltar</button>' +
      (p && l.length > 1 ? '<button class="pf-b d" id="pf-del" style="margin-left:auto">Excluir perfil</button>' : '') + '</div>';
    setTimeout(function () { b.querySelector('#pf-nm').focus(); }, 50);
    b.querySelector('#pf-c').onclick = function () { abrir(); };
    b.querySelector('#pf-sv').onclick = async function () {
      var nm = b.querySelector('#pf-nm').value.trim(), pn = b.querySelector('#pf-pn').value.trim(), e = b.querySelector('#pf-e');
      if (!nm) { e.textContent = 'Dê um nome ao perfil.'; return; }
      if (l.some(function (x) { return x.nome.toLowerCase() === nm.toLowerCase() && x !== p; })) { e.textContent = 'Já existe um perfil com esse nome.'; return; }
      if (pn && !/^\d{4,8}$/.test(pn)) { e.textContent = 'O PIN deve ter de 4 a 8 números.'; return; }
      var hp = pn ? await hash(pn) : '';
      if (p) { p.nome = nm; if (pn) p.pin = hp; var rm = b.querySelector('#pf-rm'); if (rm && rm.checked) p.pin = ''; salvar(l); if (p.id === atual.id) { if (pn) SS.setItem('perfis:ok:' + p.id, '1'); location.reload(); } else abrir(); }
      else { var n = { id: novoId(), nome: nm, pin: hp }; l.push(n); salvar(l); if (hp) SS.setItem('perfis:ok:' + n.id, '1'); trocar(n.id); }
    };
    var del = b.querySelector('#pf-del');
    if (del) del.onclick = function () {
      b.innerHTML = '<h2>Excluir “' + esc(p.nome) + '”?</h2><p class="s">Apaga todos os dados deste perfil no planejador e no planner deste aparelho. Não dá para desfazer. Digite o nome do perfil para confirmar.</p><input id="pf-cf" autocomplete="off"><div class="pf-err" id="pf-e"></div><div class="pf-row"><button class="pf-b d" id="pf-y">Excluir</button><button class="pf-b" id="pf-c">Cancelar</button></div>';
      b.querySelector('#pf-c').onclick = function () { editar(id); };
      b.querySelector('#pf-y').onclick = function () {
        if (b.querySelector('#pf-cf').value.trim() !== p.nome) { b.querySelector('#pf-e').textContent = 'O nome não confere.'; return; }
        var ks = []; for (var i = 0; i < LS.length; i++) { var k = LS.key(i); if (k && k.slice(-(p.id.length + 1)) === '@' + p.id) ks.push(k); }
        ks.forEach(function (k) { LS.removeItem(k); });
        salvar(l.filter(function (x) { return x !== p; }));
        if (p.id === atual.id) trocar(lista()[0].id); else abrir();
      };
    };
  }

  window.PERFIL = {
    id: atual.id, nome: atual.nome, inicial: (atual.nome || '?').trim().charAt(0).toUpperCase(),
    key: function (k) { return k + '@' + atual.id; },
    abrir: function () { abrir(false); }
  };
  // Perfil com PIN: pede o PIN a cada nova sessão do app.
  if (atual.pin && !SS.getItem('perfis:ok:' + atual.id)) {
    var go = function () { pedirPin(atual, fechar, true); };
    if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
  }
})();

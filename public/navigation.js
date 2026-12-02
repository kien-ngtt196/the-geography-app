import { beginLoading, loadingMarkup } from './loading.js';
import { pages } from './routes.js';

const path = location.pathname.replace(/\/$/,'') || '/';
const links = [
  ['/ban-do','Bản đồ','M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15 M15 6v15'],
  ['/hoc-tap','Góc học tập','M12 6Q7 3 3 5v14q4-2 9 1 5-3 9-1V5q-4-2-9 1v14'],
  ['/phong-hoc','Vào phòng','M15 20v-2q0-4-6-4t-6 4v2 M14 9a4 4 0 1 0-8 0 4 4 0 0 0 8 0 M16 6q5 0 4 5 M17 15q4 0 4 5']
];
const icon = d => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${d}"/></svg>`;
const header = document.querySelector('.site-head');
header.innerHTML = `<div class="head-inner">
  <a href="/" class="brand"><img src="/atlas/mark.svg" width="40" height="40" alt="">Atlat Việt</a>
  <nav class="main-nav" aria-label="Điều hướng chính">${links.map(([href,label,d])=>`<a href="${href}"${path === href || (href === '/ban-do' && path === '/ban-do-3d') ? ' aria-current="page"' : ''}>${icon(d)}${label}</a>`).join('')}
    <a href="/quan-ly-hoc-sinh" id="staff-nav" ${path==='/quan-ly-hoc-sinh' ? 'aria-current="page"' : ''} hidden>${icon('M4 20h16 M6 16v-5 M12 16V5 M18 16V8')}Quản lý lớp</a>
  </nav>
  <a href="/tai-khoan" class="account-btn">${icon('M16 8a4 4 0 1 0-8 0 4 4 0 0 0 8 0 M4 21q0-7 8-7t8 7')}
    <span class="account-label"><span class="account-name">Đăng nhập</span><span class="account-role" hidden><span aria-hidden="true">| </span><span class="account-role-name"></span></span></span>
  </a>
</div>`;

const account = header.querySelector('.account-btn');
const accountName = account.querySelector('.account-name');
const accountRole = account.querySelector('.account-role');
const accountRoleName = accountRole.querySelector('.account-role-name');
const staffNav = header.querySelector('#staff-nav');
const visitId = window.crypto?.randomUUID?.();
const reportedVisits = new Set();
const roleLabels = {teacher:'Giáo viên',student:'Học sinh'};
let accountRevision = 0;
let stopAccount;
async function updateAccount() {
  const token = ++accountRevision;
  stopAccount?.();
  stopAccount = beginLoading(account);
  try {
    const response = await fetch('/api/me',{cache:'no-store'});
    const {user} = await response.json();
    if (token !== accountRevision) return;
    const role = user?.isAdmin ? 'Admin' : roleLabels[user?.role];
    accountName.textContent = user?.name || 'Đăng nhập';
    accountRoleName.textContent = role || '';
    accountRole.hidden = !role;
    staffNav.hidden = user?.role !== 'teacher';
    if (user?.role === 'student' && visitId && !reportedVisits.has(user.id)) {
      reportedVisits.add(user.id);
      fetch('/api/visits',{method:'POST',headers:{'Content-Type':'application/json'},keepalive:true,
        body:JSON.stringify({id:visitId})}).then(response=>{
        if (!response.ok) reportedVisits.delete(user.id);
      }).catch(()=>reportedVisits.delete(user.id));
    }
  } catch {} finally {
    if (token===accountRevision) { stopAccount(); stopAccount = undefined; }
  }
}
window.addEventListener('study:account',updateAccount);
updateAccount();

const transition = document.createElement('div');
transition.className = 'route-loading';
transition.innerHTML = loadingMarkup('Đang mở trang…');
transition.hidden = true;
document.body.append(transition);
let recovery;
document.addEventListener('click',event=>{
  if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
  const anchor = event.target.closest?.('a[href]');
  if (!anchor || anchor.hasAttribute('download') || (anchor.target && anchor.target!=='_self')) return;
  const target = new URL(anchor.href,location.href);
  if (target.origin!==location.origin || !Object.hasOwn(pages,target.pathname.replace(/\/$/,'') || '/') || target.hash) return;
  transition.hidden = false;
  clearTimeout(recovery);
  recovery = setTimeout(()=>{ transition.hidden = true; },8000);
});
window.addEventListener('pageshow',()=>{
  clearTimeout(recovery);
  transition.hidden = true;
});

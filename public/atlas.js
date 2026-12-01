import { regions } from './geography.js';
import { loadingMarkup } from './loading.js';
import { atlasAnnotations } from './atlas-annotations.js';

const sheets = [
  ['Hành chính và biển đảo',[
    ['hanh-chinh','Hành chính Việt Nam','hanh-chinh-day-du','4–5'],
    ['bien-dao','Biển và đảo Việt Nam','bien-dao-day-du','8–9'],['ki-hieu','Kí hiệu chung',2,3]
  ]],
  ['Địa lí tự nhiên',[
    ['khoang-san','Khoáng sản',7,10],['khi-hau','Khí hậu',8,11],
    ['bien-doi-khi-hau','Biến đổi khí hậu',9,12],['song','Các hệ thống sông',10,13],
    ['mien-tu-nhien','Các miền tự nhiên','mien-tu-nhien-day-du','16–17']
  ]],
  ['Dân cư và kinh tế',[
    ['dan-so','Dân số',13,18],['kinh-te','Kinh tế chung',14,20],
    ['nong-nghiep','Nông nghiệp chung',15,21],['chan-nuoi-trong-trot','Chăn nuôi và trồng trọt',16,22],
    ['lam-nghiep-thuy-san','Lâm nghiệp và thủy sản',17,23],['cong-nghiep','Công nghiệp chung',18,24],
    ['cac-nganh-cong-nghiep','Một số ngành công nghiệp',19,25],
    ['giao-thong','Giao thông vận tải, bưu chính viễn thông',20,26],
    ['thuong-mai','Thương mại',21,27],['du-lich','Du lịch',22,28]
  ]],
  ['Bản đồ vùng',[
    ['bac-bo','Trung du và miền núi phía Bắc, Đồng bằng sông Hồng',23,29],
    ['bac-trung-bo','Bắc Trung Bộ',24,30],['nam-trung-bo','Vùng Nam Trung Bộ',25,31],
    ['nam-bo','Đông Nam Bộ và Đồng bằng sông Cửu Long',26,32]
  ]]
];
const regionSheets = ['bac-bo','bac-bo','bac-trung-bo','nam-trung-bo','nam-bo','nam-bo'];
const items = new Map(sheets.flatMap(([,group])=>group.map(([id,title,file,pages])=>[id,{title,file,pages}])));
const params = new URLSearchParams(location.search);
const byId = id => document.getElementById(id);
const select = byId('atlas-sheet');
const viewport = byId('atlas-viewport');
const frame = byId('atlas-frame');
const stage = byId('atlas-stage');
const state = byId('atlas-state');
const minus = byId('atlas-minus');
const plus = byId('atlas-plus');
const fit = byId('atlas-fit');
const original = byId('atlas-original');
const tilt = byId('atlas-tilt');
const workspace = byId('atlas-workspace');
const annotations = byId('atlas-annotations');
const anchorList = byId('atlas-anchor-list');
const annotation = byId('atlas-annotation');
const lowerLimit = .75;
const upperLimit = 6;
const clamp = (value,low,high) => Math.max(low,Math.min(high,value));
let zoom=1, ratio=0, revision=0;
let tilted = params.get('goc') === '3d';

for (const [name,group] of sheets) {
  const options = document.createElement('optgroup');
  options.label = name;
  for (const [id,title] of group) options.append(new Option(title,id));
  select.append(options);
}

function sizeSheet(keepCenter=false) {
  if (!ratio) return;
  const width = Math.min(viewport.clientWidth-20,(viewport.clientHeight-20)*ratio)*zoom;
  const height = width/ratio;
  const centerX = clamp((viewport.scrollLeft+viewport.clientWidth/2-frame.offsetLeft)/(frame.offsetWidth || 1),0,1);
  const centerY = clamp((viewport.scrollTop+viewport.clientHeight/2-frame.offsetTop)/(frame.offsetHeight || 1),0,1);
  frame.style.width = width+'px';
  frame.style.height = height+'px';
  if (keepCenter && zoom>1) {
    viewport.scrollTo(frame.offsetLeft+centerX*width-viewport.clientWidth/2,frame.offsetTop+centerY*height-viewport.clientHeight/2);
  } else viewport.scrollTo(0,0);
  minus.disabled = zoom<=lowerLimit;
  plus.disabled = zoom>=upperLimit;
  fit.disabled = zoom===1;
}

function renderAnnotations(id,image,title) {
  const paper = document.createElement('div');
  paper.className = 'atlas-paper';
  paper.append(image);
  let pinned = -1;
  const controls = [];
  const points = atlasAnnotations[id];
  const show = index => {
    const point = points[index];
    const heading = document.createElement('h3');
    const summary = document.createElement('p');
    heading.textContent = point?.[2] ?? 'Chú thích trên bản đồ';
    summary.textContent = point?.[3] ?? 'Rê chuột hoặc chọn một điểm để đọc chi tiết.';
    annotation.replaceChildren(heading,summary);
    controls.forEach(({marker,entry},i)=>{
      marker.dataset.active = String(i===index);
      entry.dataset.active = String(i===index);
      marker.setAttribute('aria-pressed',String(i===pinned));
      entry.setAttribute('aria-pressed',String(i===pinned));
    });
  };
  for (const [index,[x,y,label]] of points.entries()) {
    const marker = document.createElement('button');
    const entry = document.createElement('button');
    marker.className = 'atlas-anchor';
    marker.style.left = x+'%';
    marker.style.top = y+'%';
    marker.setAttribute('aria-label',label);
    marker.textContent = index+1;
    entry.textContent = `${index+1}. ${label}`;
    for (const control of [marker,entry]) {
      control.type = 'button';
      control.setAttribute('aria-controls','atlas-annotation');
      control.addEventListener('pointerenter', event=>{ if (event.pointerType==='mouse') show(index); });
      control.addEventListener('pointerleave',()=>show(pinned));
      control.addEventListener('focus',()=>show(index));
      control.addEventListener('blur',()=>show(pinned));
      control.addEventListener('click',()=>{
        pinned = pinned===index ? -1 : index;
        show(pinned);
        if (pinned!==index) return;
        if (control===entry && zoom>1) {
          const target = marker.getBoundingClientRect();
          const bounds = viewport.getBoundingClientRect();
          viewport.scrollBy(target.left-bounds.left-viewport.clientWidth/2,target.top-bounds.top-viewport.clientHeight/2);
        }
        if (control===marker && matchMedia('(max-width: 760px) and (pointer: coarse)').matches) {
          annotation.scrollIntoView({block:'nearest'});
        }
      });
      control.addEventListener('keydown',event=>{
        if (event.key!=='Escape') return;
        pinned = -1;
        show(pinned);
      });
    }
    controls.push({marker,entry});
    paper.append(marker);
  }
  anchorList.replaceChildren(...controls.map(({entry})=>entry));
  frame.replaceChildren(paper);
  annotations.setAttribute('aria-label','Chi tiết bản đồ '+title);
  show(pinned);
}

function updateTilt() {
  tilt.setAttribute('aria-pressed',String(tilted));
  workspace.classList.toggle('is-tilted',tilted && ratio>0);
  annotations.hidden = !tilted || !ratio;
  sizeSheet(zoom>1);
}

async function showSheet(id,save=true) {
  const token = ++revision;
  const {title,file,pages} = items.get(id);
  const src = '/atlas/editions/2025/'+file+'.webp';
  select.value = id;
  byId('atlas-title').textContent = title;
  byId('atlas-credit').textContent = 'Trang in '+pages+' · Atlat 2025';
  original.hidden = true;
  stage.setAttribute('aria-busy','true');
  state.innerHTML = loadingMarkup('Đang tải bản đồ…');
  state.hidden = false;
  minus.disabled = plus.disabled = fit.disabled = true;
  tilt.disabled = true;
  zoom=1;
  ratio=0;
  updateTilt();
  if (save) {
    for (const old of ['vung','to','diem']) params.delete(old);
    params.set('lop',id);
    history.replaceState(history.state,'',location.pathname+'?'+params);
  }
  const image = new Image();
  image.id='atlas-image';
  image.alt = title+' · Atlat Địa lí Việt Nam, trang in '+pages;
  image.src = src;
  try {
    await image.decode();
    if (token!==revision) return;
    renderAnnotations(id,image,title);
    ratio = image.naturalWidth/image.naturalHeight;
    tilt.disabled = false;
    updateTilt();
    original.href = src;
    original.hidden = false;
    state.hidden = true;
  } catch {
    if (token!==revision) return;
    state.innerHTML = '<p role="status">Chưa tải được bản đồ.</p><button type="button">Thử lại</button>';
    state.querySelector('button').onclick = ()=>showSheet(id,false);
  } finally {
    if (token===revision) stage.setAttribute('aria-busy','false');
  }
}

select.onchange=()=>showSheet(select.value);
minus.onclick=()=>{ zoom=clamp(zoom-.5,lowerLimit,upperLimit); sizeSheet(true); };
plus.onclick=()=>{ zoom=clamp(zoom+.5,lowerLimit,upperLimit); sizeSheet(true); };
fit.onclick=()=>{ zoom=1; sizeSheet(); };
tilt.onclick=()=>{
  tilted = !tilted;
  if (tilted) params.set('goc','3d');
  else params.delete('goc');
  params.set('lop',select.value);
  history.replaceState(history.state,'',location.pathname+'?'+params);
  updateTilt();
};
new ResizeObserver(()=>sizeSheet(zoom>1)).observe(viewport);
const region = regions.findIndex(item=>item.photo===params.get('vung'));
const requested = params.get('lop');
showSheet(items.has(requested) ? requested : region>=0 ? regionSheets[region] : requested==='regions' ? 'bac-bo' : 'hanh-chinh',false);

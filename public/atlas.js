import { regions } from './geography.js';
import { places, regionalDetails } from './map-data.js';
import { extraPlaces } from './map-places.js';

const sheets = [
  ['Hành chính và biển đảo',[
    ['hanh-chinh','Hành chính Việt Nam',[[3,4,'Phần phía Bắc và miền Trung'],[4,5,'Phần phía Nam và bảng tỉnh/thành']]],
    ['bien-dao','Biển và đảo Việt Nam',[[5,8]]],['ki-hieu','Kí hiệu chung',[[2,3]]]
  ]],
  ['Địa lí tự nhiên',[
    ['khoang-san','Khoáng sản',[[7,10]]],['khi-hau','Khí hậu',[[8,11]]],
    ['bien-doi-khi-hau','Biến đổi khí hậu',[[9,12]]],['song','Các hệ thống sông',[[10,13]]],
    ['mien-tu-nhien','Các miền tự nhiên',[[11,16,'Miền Bắc và Đông Bắc Bắc Bộ, Tây Bắc và Bắc Trung Bộ'],[12,17,'Miền Nam Trung Bộ và Nam Bộ']]]
  ]],
  ['Dân cư và kinh tế',[
    ['dan-so','Dân số',[[13,18]]],['kinh-te','Kinh tế chung',[[14,20]]],
    ['nong-nghiep','Nông nghiệp chung',[[15,21]]],['cong-nghiep','Công nghiệp chung',[[18,24]]],
    ['giao-thong','Giao thông vận tải, bưu chính viễn thông',[[20,26]]],
    ['thuong-mai','Thương mại',[[21,27]]],['du-lich','Du lịch',[[22,28]]]
  ]],
  ['Bản đồ vùng',[
    ['bac-bo','Trung du và miền núi phía Bắc, Đồng bằng sông Hồng',[[23,29]]],
    ['bac-trung-bo','Bắc Trung Bộ',[[24,30]]],['nam-trung-bo','Vùng Nam Trung Bộ',[[25,31]]],
    ['nam-bo','Đông Nam Bộ và Đồng bằng sông Cửu Long',[[26,32]]]
  ]]
];
const regionSheets = ['bac-bo','bac-bo','bac-trung-bo','nam-trung-bo','nam-bo','nam-bo'];
const items = new Map(sheets.flatMap(([,group])=>group.map(([id,title,pages])=>[id,{title,pages}])));
const params = new URLSearchParams(location.search);
const byId = id => document.getElementById(id);
const select = byId('atlas-sheet');
const search = byId('atlas-search');
const results = byId('atlas-results');
const detail = byId('atlas-entry');
const viewport = byId('atlas-viewport');
const frame = byId('atlas-frame');
const image = byId('atlas-image');
const pin = byId('atlas-pin');
const back = byId('atlas-back');
const next = byId('atlas-next');
const minus = byId('atlas-minus');
const plus = byId('atlas-plus');
const original = byId('atlas-original');
const featured = places.map((place,region)=>({...place,region,image:'/atlas/regions/'+regions[region].photo+'.jpg'}));
const regionEntries = regions.map((r,region)=>({name:r.name,locality:'Vùng địa lí',summary:r.summary,region,isRegion:true}));
const provinceNames = [
  'Cao Bằng','Tuyên Quang','Lào Cai','Lạng Sơn','Sơn La','Điện Biên','Lai Châu','Phú Thọ',
  'Thái Nguyên','Bắc Ninh','Hà Nội','Quảng Ninh','Hải Phòng','Hưng Yên','Ninh Bình','Thanh Hoá',
  'Nghệ An','Hà Tĩnh','Quảng Trị','Huế','Đà Nẵng','Quảng Ngãi','Gia Lai','Đắk Lắk',
  'Khánh Hoà','Lâm Đồng','Đồng Nai','Tây Ninh','Hồ Chí Minh','Đồng Tháp','Vĩnh Long','Cần Thơ','An Giang','Cà Mau'
];
const provinceEntries = provinceNames.map((name,i)=>({name,locality:'Tỉnh/thành · Atlat 2025',
  summary:'Tra địa danh trên bản đồ hành chính. Bảng diện tích và dân số nằm ở tờ thứ hai.',provinceSheet:i<24 ? 0 : 1}));
const entries = [...regionEntries,...provinceEntries,...featured,...extraPlaces];
const initialRegion = regions.findIndex(r=>r.photo===params.get('vung'));
let current = items.has(params.get('lop')) ? params.get('lop') : initialRegion>=0 ? regionSheets[initialRegion] : params.get('lop')==='regions' ? 'bac-bo' : 'hanh-chinh';
let pageIndex=0, zoom=1, currentPlace=null;
const normalize = value => String(value || '').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replaceAll('đ','d');
function node(tag,text) {
  const el = document.createElement(tag);
  if (text) el.textContent = text;
  return el;
}
for (const [name,group] of sheets) {
  const options = node('optgroup');
  options.label = name;
  for (const [id,title] of group) options.append(new Option(title,id));
  select.append(options);
}

function positionPin(place) {
  const [lng,lat] = place?.coordinates || [];
  // Approximation from graticule intersections on sheet "Biển và đảo Việt Nam".
  const x = 120+(lng-104)*41.1+(lat-24)*.65;
  const y = 198+(20-lat)*42.4;
  return current==='bien-dao' && x>37 && x<787 && y>34 && y<842 ? [x/787,y/1100] : null;
}
function sizeSheet(anchor) {
  const [page] = items.get(current).pages[pageIndex];
  const landscape = page===3 || page===4;
  const ratio = landscape ? 2427/1737 : 1737/2427;
  const previousWidth = frame.offsetWidth || 1;
  const previousHeight = frame.offsetHeight || 1;
  const previousLeft = frame.offsetLeft;
  const previousTop = frame.offsetTop;
  const centerX = clamp((viewport.scrollLeft+viewport.clientWidth/2-previousLeft)/previousWidth,0,1);
  const centerY = clamp((viewport.scrollTop+viewport.clientHeight/2-previousTop)/previousHeight,0,1);
  const width = Math.min(viewport.clientWidth-16,(viewport.clientHeight-16)*ratio)*zoom;
  frame.style.width = width+'px';
  frame.style.height = width/ratio+'px';
  const point = positionPin(currentPlace);
  pin.hidden = !point;
  if (point) {
    pin.style.left = point[0]*100+'%';
    pin.style.top = point[1]*100+'%';
    pin.title = currentPlace.name+' · vị trí xấp xỉ';
  }
  if (anchor && zoom>1) {
    const [x,y] = point || [centerX,centerY];
    viewport.scrollTo(frame.offsetLeft+x*width-viewport.clientWidth/2,frame.offsetTop+y*width/ratio-viewport.clientHeight/2);
  } else viewport.scrollTo(0,0);
  minus.disabled = zoom<=1;
  plus.disabled = zoom>=4;
}
const clamp = (value,low,high) => Math.max(low,Math.min(high,value));

function showSheet(id,requestedPage=0,save=true) {
  current=id;
  pageIndex=requestedPage;
  zoom=1;
  const {title,pages} = items.get(id);
  const [pdfPage,printedPage,panelTitle] = pages[pageIndex];
  select.value = id;
  byId('atlas-title').textContent = title;
  byId('atlas-credit').textContent = (panelTitle ? panelTitle+' · ' : '')+'Trang in '+printedPage+' · Atlat 2025';
  const src = '/atlas/editions/2025/'+pdfPage+'.webp';
  image.alt = title+(panelTitle ? ' — '+panelTitle : '');
  image.src = src;
  original.href = src;
  back.hidden = next.hidden = pages.length===1;
  back.disabled = pageIndex===0;
  next.disabled = pageIndex===pages.length-1;
  sizeSheet(false);
  if (save) {
    params.delete('vung');
    params.set('lop',id);
    if (pageIndex) params.set('to',String(pageIndex+1));
    else params.delete('to');
    if (currentPlace && current==='bien-dao') params.set('diem',currentPlace.name);
    else params.delete('diem');
    history.replaceState(history.state,'',location.pathname+'?'+params);
  }
}
function showEntry(entry,save=true) {
  const province = entry.provinceSheet !== undefined;
  currentPlace = entry.isRegion || province ? null : entry;
  const heading = node('h2',entry.name);
  const text = node('p',entry.note || entry.summary || entry.locality);
  detail.replaceChildren(heading,text);
  if (entry.image) {
    const pic = node('img');
    pic.src = entry.image;
    pic.alt = entry.name;
    pic.loading = 'lazy';
    detail.append(pic);
  }
  if (entry.credit) detail.append(node('small',entry.credit));
  if (entry.source) {
    const credit = node('a','Nguồn ảnh');
    credit.href = entry.source;
    credit.target = '_blank';
    credit.rel = 'noopener noreferrer';
    detail.append(credit);
  }
  if (entry.isRegion && regionalDetails[entry.region]) {
    const profile = regionalDetails[entry.region];
    const box = node('details');
    box.append(node('summary','Tự nhiên, dân cư và kinh tế'),node('p',profile.nature),
      node('p',profile.population),node('p',profile.economy),node('small',profile.source));
    detail.append(box);
  }
  detail.hidden=false;
  showSheet(entry.isRegion ? regionSheets[entry.region] : province ? 'hanh-chinh' : 'bien-dao',entry.provinceSheet ?? 0,save);
  if (save && matchMedia('(max-width: 780px)').matches) byId('atlas-title').scrollIntoView({block:'start'});
  if (currentPlace && positionPin(currentPlace)) {
    pin.setAttribute('aria-label',currentPlace.name+' · vị trí xấp xỉ');
    pin.setAttribute('role','img');
  }
  renderResults();
}
function renderResults() {
  const terms = normalize(search.value).split(/\s+/).filter(Boolean);
  const matches = terms.length ? entries.filter(row=>terms.every(term=>normalize([row.name,row.locality,row.keywords].join(' ')).includes(term))) : regionEntries;
  results.replaceChildren(...(matches.length ? matches.map(entry=>{
    const item = node('li');
    const button = node('button',entry.name);
    button.type='button';
    if (entry.locality && !entry.isRegion) button.append(node('small',entry.locality));
    button.onclick = ()=>showEntry(entry);
    item.append(button);
    return item;
  }) : [node('li','Không tìm thấy địa danh. Chọn bản đồ hành chính để tra tỉnh/thành.')]));
}
select.onchange=()=>{ currentPlace=null; detail.hidden=true; showSheet(select.value); };
search.oninput=renderResults;
back.onclick=()=>showSheet(current,pageIndex-1);
next.onclick=()=>showSheet(current,pageIndex+1);
minus.onclick=()=>{ zoom=clamp(zoom-.5,1,4); sizeSheet(true); };
plus.onclick=()=>{ zoom=clamp(zoom+.5,1,4); sizeSheet(true); };
byId('atlas-fit').onclick=()=>{ zoom=1; sizeSheet(false); };
new ResizeObserver(()=>sizeSheet(zoom>1)).observe(viewport);
const directPlace = params.get('diem') && entries.find(entry=>entry.coordinates && entry.name===params.get('diem'));
if (directPlace) showEntry(directPlace,false);
else if (initialRegion>=0) showEntry(regionEntries[initialRegion],false);
else showSheet(current,params.get('to')==='2' && items.get(current).pages.length>1 ? 1 : 0,false);
renderResults();

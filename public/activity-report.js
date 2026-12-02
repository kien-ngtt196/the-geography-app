const labels = {visits:'Lượt mở trang',practice:'Lượt luyện tập',exams:'Bài thi thử'};
const format = new Intl.NumberFormat('vi-VN');
const shortDay = day => day.slice(-2)+'/'+day.slice(5,7);

function chart(series,keys,title) {
  const total = day => keys.reduce((sum,key)=>sum+day[key],0);
  const max = Math.max(1,...series.map(total));
  const step = series.length > 7 ? Math.ceil((series.length-1)/3) : 2;
  return `<figure class="act-chart">
    <figcaption>${title}</figcaption>
    <div class="act-chart-graph" aria-hidden="true" style="--days:${series.length}">
      <div class="act-chart-scale"><span>${format.format(max)}</span><span>0</span></div>
      <div class="act-chart-plot">${series.map(day=>`<div class="act-chart-column" title="${shortDay(day.day)} ·
        ${keys.map(key=>labels[key]+': '+format.format(day[key])).join(' · ')}">${keys.map(key=>
          day[key] ? `<span class="act-chart-bar" data-metric="${key}" style="height:${100*day[key]/max}%"></span>` : ''
        ).join('')}</div>`).join('')}</div>
      <div class="act-chart-dates">${series.filter((_,i)=>i%step===0 && i<series.length-1 || i===series.length-1)
        .map(day=>`<span>${shortDay(day.day)}</span>`).join('')}</div>
    </div>
  </figure>`;
}

export function activityMarkup(activity,table) {
  const {days,series,totals} = activity;
  const metrics = Object.keys(labels);
  return `<section class="act-activity-report" aria-labelledby="activity-report-title">
    <header class="act-activity-head"><h2 id="activity-report-title">Hoạt động theo thời gian</h2>
      <form id="report-period" class="act-report-filters"><label>Khoảng thời gian<select name="days">
        ${[7,30,90].map(n=>`<option value="${n}" ${n===days ? 'selected' : ''}>${n} ngày</option>`).join('')}
      </select></label><button class="act-btn act-secondary">Áp dụng</button></form>
    </header>
    <dl class="act-activity-totals">${metrics.map(key=>`<div data-metric="${key}"><dt>${labels[key]}</dt><dd>${format.format(totals[key])}</dd></div>`).join('')}</dl>
    <div class="act-chart-grid">${chart(series,['visits'],'Lượt mở trang')}${chart(series,['practice','exams'],'Bài đã nộp')}</div>
    <p class="act-progress-caption">Tính theo ngày giờ Việt Nam. Lượt mở trang được ghi từ khi tính năng thống kê hoạt động.</p>
    <details class="act-activity-days"><summary>Số liệu từng ngày</summary>
      ${table(['Ngày',...metrics.map(key=>labels[key])],[...series].reverse().map(day=>[day.day.split('-').reverse().join('/'),
        ...metrics.map(key=>format.format(day[key]))]))}</details>
  </section>`;
}

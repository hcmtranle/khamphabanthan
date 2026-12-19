const chartForm = document.querySelector('#tuvi-form');
const chartButton = document.querySelector('#chart-button');
const chartOutput = document.querySelector('#chart-output');
const branches = [5,6,7,8,4,null,null,9,3,null,null,10,2,1,0,11];
function addText(parent, tag, text, className) { const el = document.createElement(tag); el.textContent = text; if(className) el.className=className; parent.append(el); return el; }
chartButton.addEventListener('click', async () => {
  chartOutput.replaceChildren();
  const data=Object.fromEntries(new FormData(chartForm));
  if(!data.date || !data.time || !data.gender){addText(chartOutput,'p','Để lập lá số, vui lòng nhập ngày sinh, giờ sinh và lựa chọn giới tính dùng theo quy ước của hệ. Nếu không biết giờ sinh, bạn có thể lưu thông tin và bổ sung sau.');return;}
  const [year,month,day]=data.date.split('-').map(Number);
  const hour=Number(data.time.split(':')[0]);
  if(year<1900||year>2100){addText(chartOutput,'p','Bản thử nghiệm hỗ trợ ngày sinh từ năm 1900 đến 2100.');return;}
  chartButton.disabled=true; chartButton.textContent='Đang lập lá số…';
  try {
    const {lapLaSoTuVi}=await import('https://cdn.jsdelivr.net/npm/@nhatnguyet/tu-vi@0.4.0/+esm');
    const laSo=lapLaSoTuVi('',data.gender==='male'?'Nam':'Nữ',day,month,year,Math.floor((hour+1)/2)%12);
    const lunar=laSo.ngaySinhAm;
    addText(chartOutput,'h3','Lá số Tử Vi Đẩu Số');
    addText(chartOutput,'p',`Âm lịch ${lunar.day}/${lunar.month}/${lunar.year}${lunar.leap?' (tháng nhuận)':''} · ${laSo.canChiNam} · ${laSo.amDuongMenh} · ${laSo.tenCuc} · ${laSo.banMenhNapAm}`);
    if(hour===23) addText(chartOutput,'p','Giờ Tý từ 23 giờ được tính theo ngày dương lịch đã nhập. Một số trường phái tính sang ngày tiếp theo.','hint');
    const grid=document.createElement('div');grid.className='chart-grid';chartOutput.append(grid);
    branches.forEach(branch=>{const cell=document.createElement('div');cell.className='chart-cell';grid.append(cell);if(branch===null){cell.classList.add('chart-empty');return}const palace=laSo.cung[branch];addText(cell,'small',palace.canChi||palace.chi);addText(cell,'strong',palace.tenCung);const major=palace.sao.filter(star=>star.loai==='chinh-tinh').map(star=>star.ten+(star.tuHoa?' ('+star.tuHoa+')':''));addText(cell,'p',major.join(', ')||'Vô chính diệu')});
    addText(chartOutput,'p','Dữ liệu tính toán: Nhật Nguyệt (nhatnguyet.org). Phần luận giải chi tiết đang phát triển. Lá số mang tính tham khảo.','hint');
  } catch(error) { console.error(error);addText(chartOutput,'p','Chưa tải được công cụ lập lá số. Vui lòng kiểm tra kết nối mạng và thử lại.'); }
  finally{chartButton.disabled=false;chartButton.textContent='Lập lá số';}
});

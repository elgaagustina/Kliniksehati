const $=(s,r=document)=>r.querySelector(s);
function el(tag,attrs={},...kids){const e=document.createElement(tag);
 for(const[k,v]of Object.entries(attrs)){if(k==='class')e.className=v;else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(v!==false&&v!=null)e.setAttribute(k,v)}
 kids.flat().forEach(c=>e.append(c instanceof Node?c:document.createTextNode(c)));return e}
const POLI=['Umum','Anak','Gigi','Penyakit Dalam','Kandungan'];
const iso=d=>d.toISOString().slice(0,10);
const daysAgo=n=>{const d=new Date();d.setDate(d.getDate()-n);return iso(d)};
const seed=()=>[
 {id:1,nama:'Siti Rahmawati',nik:'6310014506900001',lahir:'1990-06-05',jk:'Perempuan',darah:'O',telp:'081234567801',alamat:'Jl. A. Yani, Tanjung',poli:'Umum',keluhan:'Demam tiga hari',diagnosis:'Infeksi virus',tgl:daysAgo(0)},
 {id:2,nama:'Muhammad Fajar',nik:'6310011203080002',lahir:'2008-03-12',jk:'Laki-laki',darah:'A',telp:'081234567802',alamat:'Jl. Pangeran Antasari',poli:'Gigi',keluhan:'Gigi berlubang',diagnosis:'Karies',tgl:daysAgo(1)},
 {id:3,nama:'Hj. Norjanah',nik:'6310016001550003',lahir:'1955-01-20',jk:'Perempuan',darah:'B',telp:'081234567803',alamat:'Jl. Garuda, Tanjung',poli:'Penyakit Dalam',keluhan:'Pusing, tekanan darah naik',diagnosis:'Hipertensi',tgl:daysAgo(1)},
 {id:4,nama:'Aisyah Putri',nik:'6310014408200004',lahir:'2020-08-04',jk:'Perempuan',darah:'AB',telp:'081234567804',alamat:'Jl. Veteran',poli:'Anak',keluhan:'Batuk pilek',diagnosis:'ISPA',tgl:daysAgo(2)},
 {id:5,nama:'Budi Santoso',nik:'6310010907850005',lahir:'1985-07-09',jk:'Laki-laki',darah:'O',telp:'081234567805',alamat:'Jl. Hasan Basri',poli:'Umum',keluhan:'Nyeri lambung',diagnosis:'Gastritis',tgl:daysAgo(4)},
 {id:6,nama:'Dewi Lestari',nik:'6310015511950006',lahir:'1995-11-15',jk:'Perempuan',darah:'A',telp:'081234567806',alamat:'Jl. Jenderal Sudirman',poli:'Kandungan',keluhan:'Kontrol kehamilan',diagnosis:'Hamil 20 minggu',tgl:daysAgo(5)}];
let pasien;
try{const s=localStorage.getItem('pasien');pasien=s?JSON.parse(s):seed()}catch(e){pasien=seed()}
const simpan=()=>{try{localStorage.setItem('pasien',JSON.stringify(pasien))}catch(e){}};
const umur=l=>Math.floor((Date.now()-new Date(l))/31557600000);
const tglID=t=>new Date(t+'T00:00').toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'});
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),2200)}

/* Navigasi */
const MENU=[['dashboard','▦','Dashboard'],['tambah','＋','Input pasien'],['daftar','☰','Daftar pasien']];
const nav=$('#nav');
nav.append(el('div',{class:'logo'},el('i',{},'+'),'Klinik Sehati'));
MENU.forEach(([id,ic,lb])=>nav.append(el('button',{'data-v':id,onclick:()=>show(id)},el('span',{'aria-hidden':'true'},ic),lb)));
nav.append(el('div',{class:'spacer'}));
function show(id){
 if(id==='tambah'&&!show.edit)buildForm();show.edit=false;
 document.querySelectorAll('.view').forEach(v=>v.classList.toggle('on',v.id==='v-'+id));
 nav.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v===id));
 if(id==='dashboard')renderDashboard();if(id==='daftar')renderDaftar();
 if(location.hash!=='#'+id)history.replaceState(null,'','#'+id);window.scrollTo(0,0)}

function header(t,s,btn){return el('div',{class:'head'},el('div',{},el('h1',{},t),el('p',{},s)),btn||'')}

/* Dashboard */
function renderDashboard(){
 const v=$('#v-dashboard');v.replaceChildren();
 const hari=iso(new Date());
 const hariIni=pasien.filter(p=>p.tgl===hari).length;
 const rata=pasien.length?Math.round(pasien.reduce((a,p)=>a+umur(p.lahir),0)/pasien.length):0;
 const minggu=pasien.filter(p=>p.tgl>=daysAgo(6)).length;
 v.append(header('Dashboard','Ringkasan kunjungan pasien di klinik.',el('button',{class:'btn',onclick:()=>show('tambah')},'Tambah pasien')));
 const st=el('div',{class:'stats'});
 [[pasien.length,'Total pasien'],[hariIni,'Kunjungan hari ini'],[minggu,'Kunjungan 7 hari'],[rata+' th','Rata-rata umur']].forEach(([n,l])=>st.append(el('div',{class:'stat'},el('b',{},String(n)),el('span',{},l))));
 v.append(st);
 const days=[...Array(7)].map((_,i)=>daysAgo(6-i));
 const cnt=days.map(d=>pasien.filter(p=>p.tgl===d).length);const mx=Math.max(1,...cnt);
 const chart=el('div',{class:'chart',role:'img','aria-label':'Grafik kunjungan 7 hari terakhir'});
 days.forEach((d,i)=>chart.append(el('div',{class:'col'},el('em',{},String(cnt[i])),el('div',{class:'bar',style:`height:${cnt[i]/mx*100}%`}),new Date(d+'T00:00').toLocaleDateString('id-ID',{weekday:'short'}))));
 const poli=el('div',{});
 const pc=POLI.map(n=>[n,pasien.filter(p=>p.poli===n).length]);const pm=Math.max(1,...pc.map(x=>x[1]));
 pc.forEach(([n,c])=>poli.append(el('div',{class:'row'},el('span',{class:'lbl'},n),el('div',{class:'track'},el('div',{class:'fill',style:`width:${c/pm*100}%`})),el('span',{class:'n'},String(c)))));
 v.append(el('div',{class:'grid2'},el('div',{class:'panel'},el('h2',{},'Kunjungan 7 hari terakhir'),chart),el('div',{class:'panel'},el('h2',{},'Pasien per poli'),poli)));
 const rc=el('ul',{class:'recent'});
 [...pasien].sort((a,b)=>b.tgl.localeCompare(a.tgl)||b.id-a.id).slice(0,5).forEach(p=>rc.append(el('li',{},el('div',{},el('b',{},p.nama),el('br'),el('small',{},p.diagnosis||p.keluhan)),el('div',{style:'text-align:right'},el('span',{class:'tag'},p.poli),el('br'),el('small',{},tglID(p.tgl))))));
 if(!pasien.length)rc.append(el('li',{class:'empty'},'Belum ada pasien. Tambahkan pasien pertama.'));
 v.append(el('div',{class:'panel',style:'margin-top:12px'},el('h2',{},'Kunjungan terbaru'),rc));
}

/* Formulir */
let editId=null;
const FIELDS=[
 ['nama','Nama lengkap','text',{required:1,placeholder:'Contoh: Siti Rahmawati'}],
 ['nik','NIK (16 digit)','text',{required:1,inputmode:'numeric',maxlength:16}],
 ['lahir','Tanggal lahir','date',{required:1}],
 ['jk','Jenis kelamin','select',{opts:['Laki-laki','Perempuan'],required:1}],
 ['darah','Golongan darah','select',{opts:['A','B','AB','O']}],
 ['telp','No. telepon','tel',{required:1,inputmode:'tel',placeholder:'08xxxxxxxxxx'}],
 ['poli','Poli tujuan','select',{opts:POLI,required:1}],
 ['tgl','Tanggal kunjungan','date',{required:1}],
 ['alamat','Alamat','textarea',{full:1,required:1}],
 ['keluhan','Keluhan','textarea',{full:1,required:1}],
 ['diagnosis','Diagnosis (opsional)','text',{full:1}]];
function buildForm(p){
 editId=p?p.id:null;
 const v=$('#v-tambah');v.replaceChildren(header(p?'Edit pasien':'Input pasien',p?'Ubah data pasien, lalu simpan perubahan.':'Isi data pasien yang datang berobat.'));
 const f=el('form',{novalidate:1,class:'panel',onsubmit:submitForm});
 FIELDS.forEach(([id,lb,type,o])=>{
  let inp;
  if(type==='select'){inp=el('select',{id,name:id},el('option',{value:''},'Pilih…'),o.opts.map(x=>el('option',{value:x},x)))}
  else if(type==='textarea')inp=el('textarea',{id,name:id});
  else inp=el('input',{id,name:id,type,placeholder:o.placeholder,inputmode:o.inputmode,maxlength:o.maxlength});
  f.append(el('div',{class:'f'+(o.full?' full':''),id:'f-'+id},el('label',{for:id},lb),inp,el('div',{class:'err',id:'e-'+id,'aria-live':'polite'})));
  inp.addEventListener('input',()=>setErr(id,''));
 });
 f.append(el('div',{class:'actions'},p?el('button',{type:'button',class:'btn ghost',onclick:()=>show('daftar')},'Batal'):el('button',{type:'button',class:'btn ghost',onclick:()=>{f.reset();$('#tgl').value=iso(new Date());clearErrs()}},'Kosongkan'),el('button',{type:'submit',class:'btn'},p?'Simpan perubahan':'Simpan pasien')));
 v.append(f);$('#tgl').max=iso(new Date());$('#lahir').max=iso(new Date());
 if(p)FIELDS.forEach(([id])=>{$('#'+id).value=p[id]||''});else $('#tgl').value=iso(new Date());
}
function setErr(id,m){$('#e-'+id).textContent=m;$('#f-'+id).classList.toggle('bad',!!m)}
function clearErrs(){FIELDS.forEach(([id])=>setErr(id,''))}
function submitForm(e){
 e.preventDefault();const d={};let first=null;
 FIELDS.forEach(([id,lb,t,o])=>{d[id]=$('#'+id).value.trim();let m='';
  if(o.required&&!d[id])m=lb+' wajib diisi.';
  else if(id==='nik'&&!/^\d{16}$/.test(d[id]))m='NIK harus 16 digit angka.';
  else if(id==='telp'&&!/^(\+62|0)\d{8,13}$/.test(d[id]))m='Nomor telepon tidak valid. Gunakan format 08xxxxxxxxxx.';
  else if(id==='nik'&&pasien.some(p=>p.nik===d[id]&&p.id!==editId))m='NIK ini sudah terdaftar.';
  setErr(id,m);if(m&&!first)first=id});
 if(first){$('#'+first).focus();return}
 if(editId){pasien=pasien.map(p=>p.id===editId?{...d,id:editId}:p);toast('Perubahan tersimpan')}else{d.id=Date.now();pasien.push(d);toast('Pasien tersimpan')}
 simpan();buildForm();show('daftar');
}

/* Daftar */
let q='';
function renderDaftar(){
 const v=$('#v-daftar');v.replaceChildren(header('Daftar pasien',pasien.length+' pasien terdaftar.',el('button',{class:'btn',onclick:()=>show('tambah')},'Tambah pasien')));
 const s=el('input',{type:'search',placeholder:'Cari nama, NIK, atau diagnosis','aria-label':'Cari pasien',value:q});
 v.append(el('div',{class:'tools'},s));const box=el('div',{class:'tbl'});v.append(box);
 const draw=()=>{q=s.value.toLowerCase();box.replaceChildren();
  const rows=pasien.filter(p=>[p.nama,p.nik,p.diagnosis,p.poli].join(' ').toLowerCase().includes(q)).sort((a,b)=>b.tgl.localeCompare(a.tgl)||b.id-a.id);
  if(!rows.length){box.append(el('div',{class:'empty'},pasien.length?'Tidak ada pasien yang cocok. Coba kata kunci lain.':'Belum ada pasien. Pilih Tambah pasien untuk memulai.'));return}
  const t=el('table',{},el('thead',{},el('tr',{},['Pasien','Umur / JK','Poli','Keluhan','Kunjungan',''].map(h=>el('th',{},h)))));
  const tb=el('tbody');
  rows.forEach(p=>{
   const del=el('button',{class:'btn danger'},'Hapus');
   del.addEventListener('click',()=>{if(del.dataset.s){pasien=pasien.filter(x=>x.id!==p.id);simpan();toast('Pasien dihapus');renderDaftar()}else{del.dataset.s=1;del.textContent='Yakin hapus?';setTimeout(()=>{delete del.dataset.s;del.textContent='Hapus'},3000)}});
   const td=(l,...c)=>el('td',{'data-l':l},...c);
   tb.append(el('tr',{},
    td('Pasien',el('div',{},el('b',{},p.nama),el('br'),el('small',{},p.nik))),
    td('Umur / JK',umur(p.lahir)+' th, '+p.jk),
    td('Poli',el('span',{class:'tag'},p.poli)),
    td('Keluhan',p.diagnosis?p.keluhan+' → '+p.diagnosis:p.keluhan),
    td('Kunjungan',tglID(p.tgl)),
    td('',el('div',{style:'display:flex;gap:6px'},el('button',{class:'btn ghost',style:'padding:6px 12px;font-size:.875rem',onclick:()=>{buildForm(p);show.edit=true;show('tambah')}},'Edit'),del))));
  });
  t.append(tb);box.append(t)};
 s.addEventListener('input',draw);draw();
}

buildForm();
show(MENU.some(m=>m[0]===location.hash.slice(1))?location.hash.slice(1):'dashboard');

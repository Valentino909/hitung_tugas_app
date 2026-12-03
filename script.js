let tarif = 6400;
let riwayat = JSON.parse(localStorage.getItem('riwayat') || '[]');

const jumlahEl  = document.getElementById('jumlah');
const totalEl   = document.getElementById('total');
const targetEl  = document.getElementById('target');
const butuhEl   = document.getElementById('butuh');
const nyataEl   = document.getElementById('total-nyata');
const tombolTarif  = document.querySelectorAll('.tarif');
const tombolTab    = document.querySelectorAll('.tab');
const menuHitung   = document.getElementById('menu-hitung');
const menuTarget   = document.getElementById('menu-target');
const menuRiwayat  = document.getElementById('menu-riwayat');
const tarifSection = document.getElementById('tarif-section');
const riwayatList  = document.getElementById('riwayat-list');
const hapusBtn     = document.getElementById('hapus-riwayat');
const tambahBtn    = document.getElementById('tambah');
const kurangBtn    = document.getElementById('kurang');

const rupiah = n => 'Rp ' + n.toLocaleString('id-ID');
const angka = str => parseInt(String(str).replace(/\D/g, '')) || 0;

function formatInput(el) {
  const val = angka(el.value);
  el.value = val ? val.toLocaleString('id-ID') : '';
  return val;
}

function hitungTotal() {
  const jumlah = angka(jumlahEl.value);
  totalEl.textContent = rupiah(jumlah * tarif);
  return jumlah;
}

function hitungTarget() {
  const target = angka(targetEl.value);
  if (target <= 0) {
    butuhEl.textContent = '0 tugas';
    nyataEl.textContent = '';
    return 0;
  }
  const butuh = Math.ceil(target / tarif);
  butuhEl.textContent = butuh + ' tugas';
  nyataEl.textContent = 'Total sebenarnya: ' + rupiah(butuh * tarif);
  return target;
}

function simpanRiwayat(teks) {
  const waktu = new Date().toLocaleString('id-ID', {
    day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
  });
  riwayat.unshift({ teks, waktu });
  if (riwayat.length > 20) riwayat.pop();
  localStorage.setItem('riwayat', JSON.stringify(riwayat));
  renderRiwayat();
}

function renderRiwayat() {
  if (!riwayat.length) {
    riwayatList.innerHTML = '<li class="empty">Belum ada riwayat</li>';
    return;
  }
  riwayatList.innerHTML = riwayat.map((r, i) =>
    `<li data-i="${i}"><span>${r.teks}</span><span class="tgl">${r.waktu}</span></li>`
  ).join('');

  riwayatList.querySelectorAll('li[data-i]').forEach(li => {
    li.addEventListener('click', () => {
      const teks = li.querySelector('span').textContent;
      const m = teks.match(/^(\d+)\s+tugas/);
      if (m) {
        jumlahEl.value = parseInt(m[1]).toLocaleString('id-ID');
        hitungTotal();
        pindahTab('hitung');
      }
    });
  });
}

hapusBtn.addEventListener('click', () => {
  if (riwayat.length && confirm('Hapus semua riwayat?')) {
    riwayat = [];
    localStorage.removeItem('riwayat');
    renderRiwayat();
  }
});

tambahBtn.addEventListener('click', () => {
  const n = angka(jumlahEl.value) + 1;
  jumlahEl.value = n.toLocaleString('id-ID');
  hitungTotal();
});

kurangBtn.addEventListener('click', () => {
  const n = Math.max(0, angka(jumlahEl.value) - 1);
  jumlahEl.value = n ? n.toLocaleString('id-ID') : '';
  hitungTotal();
});

jumlahEl.addEventListener('input', () => {
  formatInput(jumlahEl);
  hitungTotal();
});
targetEl.addEventListener('input', () => {
  formatInput(targetEl);
  hitungTarget();
});

jumlahEl.addEventListener('blur', () => {
  const n = angka(jumlahEl.value);
  if (n > 0) {
    simpanRiwayat(`${n.toLocaleString('id-ID')} tugas × ${rupiah(tarif)} = ${rupiah(n * tarif)}`);
    jumlahEl.value = '';
    hitungTotal();
  }
});

tombolTarif.forEach(btn => {
  btn.addEventListener('click', () => {
    tombolTarif.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    tarif = parseInt(btn.dataset.tarif);
    hitungTotal();
    hitungTarget();
  });
});

function pindahTab(menu) {
  tombolTab.forEach(t => t.classList.toggle('active', t.dataset.menu === menu));
  menuHitung.classList.toggle('active', menu === 'hitung');
  menuTarget.classList.toggle('active', menu === 'target');
  menuRiwayat.classList.toggle('active', menu === 'riwayat');
  tarifSection.style.display = menu === 'riwayat' ? 'none' : 'block';
}

tombolTab.forEach(tab => {
  tab.addEventListener('click', () => pindahTab(tab.dataset.menu));
});

renderRiwayat();
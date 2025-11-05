// Array menyimpan daftar menu & pesanan
let daftarMenu = [];
let daftarPesanan = [];

// Ambil elemen DOM
const formMenu = document.getElementById('formMenu');
const inputNama = document.getElementById('nama');
const inputHarga = document.getElementById('harga');
const inputDeskripsi = document.getElementById('deskripsi');
const inputFoto = document.getElementById('foto');
const menuList = document.getElementById('menuList');
const orderList = document.getElementById('orderList');
const totalHarga = document.getElementById('totalHarga');
const btnPesanSekarang = document.getElementById('btnPesanSekarang'); // Tombol baru

// --- Bagian 1: Manajemen Menu ---

// Event submit form Tambah Menu
formMenu.addEventListener('submit', function (e) {
  e.preventDefault();

  const nama = inputNama.value.trim();
  const harga = parseInt(inputHarga.value);
  const deskripsi = inputDeskripsi.value.trim();
  // Menggunakan placeholder jika URL foto kosong
  const foto = inputFoto.value.trim() || 'https://via.placeholder.com/400x300?text=Menu+Baru';

  // Validasi sederhana
  if (!nama || isNaN(harga) || harga <= 0) {
    alert('Nama dan harga harus diisi dengan benar!');
    return;
  }

  // Buat object makanan
  const makanan = {
    id: Date.now(), // ID unik berdasarkan timestamp
    nama,
    harga,
    deskripsi,
    foto
  };

  // Tambahkan ke array dan render
  daftarMenu.push(makanan);
  formMenu.reset();
  renderMenu();
});

// Fungsi render daftar menu
function renderMenu() {
  menuList.innerHTML = ''; // kosongkan dulu

  if (daftarMenu.length === 0) {
    menuList.innerHTML = `<p class="text-gray-500 sm:col-span-2">Belum ada menu ditambahkan. Silakan tambahkan menu melalui formulir di sebelah kiri.</p>`;
    return;
  }

  daftarMenu.forEach(makanan => {
    const card = document.createElement('div');
    card.className = 'bg-white rounded-lg shadow overflow-hidden flex flex-col border border-gray-200 hover:shadow-xl transition';

    // Perhatikan penambahan tag "loading" dan "onerror" untuk gambar
    card.innerHTML = `
      <img src="${makanan.foto}" alt="${makanan.nama}" class="h-40 w-full object-cover" loading="lazy" 
           onerror="this.onerror=null; this.src='https://via.placeholder.com/400x300?text=Gambar+Rusak';"
      >
      <div class="p-4 flex-1">
        <h3 class="font-semibold text-lg">${makanan.nama}</h3>
        <p class="text-sm text-gray-500 mt-1">${makanan.deskripsi || 'Tidak ada deskripsi'}</p>
        <p class="font-bold text-blue-600 mt-2">Rp ${makanan.harga.toLocaleString('id-ID')}</p>
      </div>
      <button class="bg-green-500 text-white py-2 hover:bg-green-600 transition font-medium">Tambah ke Pesanan</button>
    `;

    const btn = card.querySelector('button');
    btn.addEventListener('click', () => tambahPesanan(makanan));

    menuList.appendChild(card);
  });
}

// --- Bagian 2: Manajemen Pesanan ---

// Tambah ke pesanan
function tambahPesanan(makanan) {
  const found = daftarPesanan.find(item => item.id === makanan.id);

  if (found) {
    found.jumlah += 1;
  } else {
    // Membuat salinan objek makanan dan menambahkan properti jumlah
    daftarPesanan.push({ ...makanan, jumlah: 1 });
  }

  renderPesanan();
}

// Render daftar pesanan
function renderPesanan() {
  orderList.innerHTML = '';
  let total = 0;

  if (daftarPesanan.length === 0) {
    totalHarga.textContent = 'Belum ada pesanan.';
    btnPesanSekarang.disabled = true; // Non-aktifkan tombol checkout
    return;
  }
  
  btnPesanSekarang.disabled = false; // Aktifkan tombol checkout

  daftarPesanan.forEach(item => {
    const subTotal = item.harga * item.jumlah;
    const li = document.createElement('li');
    li.className = 'flex justify-between items-center py-3';

    li.innerHTML = `
      <div>
        <p class="font-semibold">${item.nama}</p>
        <p class="text-sm text-gray-500">Rp ${item.harga.toLocaleString('id-ID')} × ${item.jumlah}</p>
        <p class="text-sm font-medium text-red-500">Subtotal: Rp ${subTotal.toLocaleString('id-ID')}</p>
      </div>
      <div class="flex gap-1 items-center">
        <button class="bg-yellow-500 text-white btn-order rounded decrease hover:bg-yellow-600">-</button>
        <span class="px-2">${item.jumlah}</span>
        <button class="bg-yellow-500 text-white btn-order rounded increase hover:bg-yellow-600">+</button>
        <button class="bg-red-500 text-white px-2 py-1 rounded text-sm ml-2 delete hover:bg-red-600">Hapus</button>
      </div>
    `;

    // Event tombol
    li.querySelector('.delete').addEventListener('click', () => hapusPesanan(item.id));
    li.querySelector('.increase').addEventListener('click', () => ubahJumlah(item.id, 1));
    li.querySelector('.decrease').addEventListener('click', () => ubahJumlah(item.id, -1));

    total += subTotal;
    orderList.appendChild(li);
  });

  // Tampilkan total harga
  totalHarga.textContent = `Total: Rp ${total.toLocaleString('id-ID')}`;
}

// Fungsi hapus & ubah jumlah
function hapusPesanan(id) {
  // Filter keluar item dengan ID yang cocok
  daftarPesanan = daftarPesanan.filter(item => item.id !== id);
  renderPesanan();
}

function ubahJumlah(id, delta) {
  const item = daftarPesanan.find(i => i.id === id);
  if (!item) return;

  item.jumlah += delta;

  if (item.jumlah <= 0) {
    // Jika jumlah menjadi 0 atau kurang, hapus item
    hapusPesanan(id);
  } else {
    renderPesanan();
  }
}

// --- Bagian 3: Checkout (Pesan Sekarang) ---

// Fungsi Pesan Sekarang (Checkout)
function pesanSekarang() {
  if (daftarPesanan.length === 0) {
    alert('Pesanan Anda masih kosong! Silakan tambahkan menu terlebih dahulu.');
    return;
  }

  // Hitung total harga akhir
  const total = daftarPesanan.reduce((acc, item) => acc + (item.harga * item.jumlah), 0);
  const totalRupiah = total.toLocaleString('id-ID'); // Format ke Rupiah

  let ringkasanPesanan = '*** Ringkasan Pesanan Anda ***\n\n';
  daftarPesanan.forEach(item => {
    ringkasanPesanan += `- ${item.nama} (${item.harga.toLocaleString('id-ID')} x ${item.jumlah}) = Rp ${(item.harga * item.jumlah).toLocaleString('id-ID')}\n`;
  });

  ringkasanPesanan += `\n------------------------------\n`;
  ringkasanPesanan += `TOTAL AKHIR: Rp ${totalRupiah}`;

  // Tampilkan ringkasan dan konfirmasi
  const konfirmasi = confirm(`${ringkasanPesanan}\n\nApakah Anda yakin ingin melanjutkan pesanan?`);

  if (konfirmasi) {
    // Logika setelah konfirmasi
    alert(`Pesanan senilai Rp ${totalRupiah} berhasil dibuat! Silakan tunggu. Terima kasih!`);
    
    // Kosongkan daftar pesanan setelah checkout
    daftarPesanan = [];
    renderPesanan(); // Perbarui tampilan pesanan (kosong)
  } else {
    alert('Pesanan dibatalkan.');
  }
}

// Event listener untuk tombol Pesan Sekarang
btnPesanSekarang.addEventListener('click', pesanSekarang);

// --- Inisialisasi Awal ---

// Panggil fungsi render untuk menampilkan tampilan awal saat halaman dimuat
renderMenu();
renderPesanan();
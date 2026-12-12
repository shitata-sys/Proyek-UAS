
// ============================================================
// COMPUTER STORE MANAGEMENT
// Pengelolaan produk, stok, transaksi, dan laporan penjualan
// ============================================================

// ============================================================
// 1. DATA AWAL DAN PENYIMPANAN
// ============================================================

// Data contoh awal. Data selanjutnya disimpan pada LocalStorage.
const initialProducts = [
    {
        id: 1,
        nama: "Mouse Wireless Logitech",
        kategori: "Aksesoris",
        harga: 125000,
        stok: 18
    },
    {
        id: 2,
        nama: "Keyboard Mechanical",
        kategori: "Perangkat Input",
        harga: 350000,
        stok: 8
    },
    {
        id: 3,
        nama: "SSD 512GB",
        kategori: "Penyimpanan",
        harga: 620000,
        stok: 4
    },
    {
        id: 4,
        nama: "RAM DDR4 8GB",
        kategori: "Komponen PC",
        harga: 290000,
        stok: 12
    },
    {
        id: 5,
        nama: "Monitor LED 24 Inch",
        kategori: "Perangkat Output",
        harga: 1450000,
        stok: 3
    },
    {
        id: 6,
        nama: "Kabel LAN 10 Meter",
        kategori: "Jaringan",
        harga: 45000,
        stok: 25
    }
];

// Mengambil data dari LocalStorage.
function getData(key, fallback) {
    const saved = localStorage.getItem(key);

    return saved ? JSON.parse(saved) : fallback;
}

// Menyimpan data ke LocalStorage browser.
function saveData(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

// Object dan Array digunakan untuk menyimpan data produk dan transaksi.
let products = getData("cs_products", initialProducts);
let transactions = getData("cs_transactions", []);

if (!localStorage.getItem("cs_products")) {
    saveData("cs_products", products);
}

// ============================================================
// 2. FUNGSI BANTUAN
// ============================================================

// Mengubah angka menjadi format mata uang Rupiah.
function rupiah(number) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(number || 0);
}

// Mengamankan teks sebelum ditampilkan ke dalam HTML.
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    }[char]));
}

// Menampilkan pesan informasi atau kesalahan.
function setMessage(id, message, isError = false) {
    const el = document.getElementById(id);

    if (el) {
        el.textContent = message;
        el.style.color = isError ? "#c43d4b" : "#16845b";
    }
}

// ============================================================
// 3. DASHBOARD
// ============================================================

function renderDashboard() {
    // Menghitung seluruh stok produk.
    const totalStock = products.reduce(
        (sum, product) => sum + Number(product.stok),
        0
    );

    // Menghitung total pendapatan transaksi.
    const revenue = transactions.reduce(
        (sum, item) => sum + item.total,
        0
    );

    // Menyiapkan data ringkasan dashboard.
    const values = {
        totalProduk: products.length,
        totalStok: totalStock,
        stokMenipis: products.filter(p => p.stok <= 5).length,
        totalPenjualan: rupiah(revenue)
    };

    // Memasukkan data ke elemen HTML.
    Object.keys(values).forEach(id => {
        const el = document.getElementById(id);

        if (el) {
            el.textContent = values[id];
        }
    });

    // Menampilkan produk dengan stok 5 atau kurang.
    const low = products.filter(product => product.stok <= 5);
    const lowBody = document.getElementById("lowStockTable");

    if (lowBody) {
        lowBody.innerHTML = low.length
            ? low.map(p => `
                <tr>
                    <td><strong>${escapeHTML(p.nama)}</strong></td>
                    <td>${escapeHTML(p.kategori)}</td>
                    <td>${p.stok}</td>
                    <td>
                        <span class="status low">Stok menipis</span>
                    </td>
                </tr>
            `).join("")
            : `
                <tr>
                    <td colspan="4" class="empty-state">
                        Semua stok produk dalam kondisi cukup.
                    </td>
                </tr>
            `;
    }

    // Menampilkan lima transaksi terbaru.
    const recent = document.getElementById("recentTable");

    if (recent) {
        recent.innerHTML = transactions
            .slice()
            .reverse()
            .slice(0, 5)
            .map(t => `
                <tr>
                    <td>${t.tanggal}</td>
                    <td>${escapeHTML(t.produk)}</td>
                    <td>${t.jumlah}</td>
                    <td><strong>${rupiah(t.total)}</strong></td>
                </tr>
            `).join("") || `
                <tr>
                    <td colspan="4" class="empty-state">
                        Belum ada transaksi penjualan.
                    </td>
                </tr>
            `;
    }
}

// ============================================================
// 4. PENGELOLAAN DATA PRODUK
// ============================================================

// Mengembalikan form ke kondisi awal.
function resetProductForm() {
    const form = document.getElementById("productForm");

    if (!form) return;

    form.reset();

    document.getElementById("productId").value = "";
    document.getElementById("formTitle").textContent = "Tambah Produk";
    document.getElementById("saveProduct").textContent = "Simpan Produk";
    document.getElementById("cancelEdit").hidden = true;
}

// Menampilkan daftar produk dan hasil pencarian.
function renderProducts(filter = "") {
    const body = document.getElementById("productTable");

    if (!body) return;

    const term = filter.toLowerCase();

    const filtered = products.filter(p =>
        p.nama.toLowerCase().includes(term) ||
        p.kategori.toLowerCase().includes(term)
    );

    document.getElementById("productCount").textContent =
        `${filtered.length} produk`;

    body.innerHTML = filtered.map(p => `
        <tr>
            <td><strong>${escapeHTML(p.nama)}</strong></td>
            <td>${escapeHTML(p.kategori)}</td>
            <td>${rupiah(p.harga)}</td>
            <td>
                <span class="status ${p.stok <= 5 ? "low" : ""}">
                    ${p.stok} unit
                </span>
            </td>
            <td>
                <button class="action-btn" data-edit="${p.id}">
                    Edit
                </button>
                <button class="action-btn delete" data-delete="${p.id}">
                    Hapus
                </button>
            </td>
        </tr>
    `).join("") || `
        <tr>
            <td colspan="5" class="empty-state">
                Produk tidak ditemukan.
            </td>
        </tr>
    `;
}

// Mengaktifkan fitur tambah, edit, hapus, dan pencarian produk.
function initProductPage() {
    const form = document.getElementById("productForm");

    if (!form) return;

    renderProducts();

    // EventListener untuk menyimpan produk.
    form.addEventListener("submit", event => {
        event.preventDefault();

        const id = document.getElementById("productId").value;
        const nama = document.getElementById("namaProduk").value.trim();
        const kategori = document.getElementById("kategori").value;
        const harga = Number(document.getElementById("harga").value);
        const stok = Number(document.getElementById("stok").value);

        // Memeriksa kelengkapan dan kebenaran data.
        if (
            !nama ||
            !kategori ||
            harga <= 0 ||
            stok < 0 ||
            !Number.isInteger(stok)
        ) {
            setMessage(
                "productMessage",
                "Periksa kembali data produk.",
                true
            );
            return;
        }

        // Memeriksa apakah nama produk sudah terdaftar.
        const duplicate = products.some(p =>
            p.nama.toLowerCase() === nama.toLowerCase() &&
            String(p.id) !== id
        );

        if (duplicate) {
            setMessage(
                "productMessage",
                "Nama produk tersebut sudah terdaftar.",
                true
            );
            return;
        }

        // Memperbarui data jika sedang melakukan edit.
        if (id) {
            products = products.map(p =>
                p.id == id
                    ? { ...p, nama, kategori, harga, stok }
                    : p
            );

            setMessage(
                "productMessage",
                "Data produk berhasil diperbarui."
            );
        } else {
            // Menambahkan produk baru.
            products.push({
                id: Date.now(),
                nama,
                kategori,
                harga,
                stok
            });

            setMessage(
                "productMessage",
                "Produk berhasil ditambahkan."
            );
        }

        saveData("cs_products", products);
        renderProducts();
        resetProductForm();
    });

    // EventListener untuk membatalkan proses edit.
    document.getElementById("cancelEdit").addEventListener(
        "click",
        resetProductForm
    );

    // EventListener untuk tombol edit dan hapus.
    document.getElementById("productTable").addEventListener(
        "click",
        event => {
            const editId = event.target.dataset.edit;
            const deleteId = event.target.dataset.delete;

            // Mengisi form dengan data produk yang dipilih.
            if (editId) {
                const p = products.find(item => item.id == editId);

                document.getElementById("productId").value = p.id;
                document.getElementById("namaProduk").value = p.nama;
                document.getElementById("kategori").value = p.kategori;
                document.getElementById("harga").value = p.harga;
                document.getElementById("stok").value = p.stok;

                document.getElementById("formTitle").textContent = "Edit Produk";
                document.getElementById("saveProduct").textContent =
                    "Perbarui Produk";
                document.getElementById("cancelEdit").hidden = false;

                window.scrollTo({
                    top: 0,
                    behavior: "smooth"
                });
            }

            // Menghapus produk setelah konfirmasi.
            if (
                deleteId &&
                confirm("Yakin ingin menghapus produk ini?")
            ) {
                products = products.filter(p => p.id != deleteId);

                saveData("cs_products", products);
                renderProducts();

                setMessage(
                    "productMessage",
                    "Produk berhasil dihapus."
                );
            }
        }
    );

    // Fitur pencarian menggunakan jQuery.
    if (window.jQuery) {
        $("#searchProduct").on("input", function () {
            renderProducts($(this).val());
        });
    } else {
        // Alternatif pencarian jika jQuery tidak tersedia.
        document.getElementById("searchProduct").addEventListener(
            "input",
            e => renderProducts(e.target.value)
        );
    }
}

// ============================================================
// 5. TRANSAKSI PENJUALAN
// ============================================================

// Menampilkan produk yang masih memiliki stok.
function renderProductOptions() {
    const select = document.getElementById("salesProduct");

    if (!select) return;

    select.innerHTML = `
        <option value="">Pilih produk</option>
        ${products
            .filter(p => p.stok > 0)
            .map(p => `
                <option value="${p.id}">
                    ${escapeHTML(p.nama)} — ${rupiah(p.harga)}
                    (Stok: ${p.stok})
                </option>
            `).join("")}
    `;
}

// Menghitung subtotal berdasarkan produk dan jumlah pembelian.
function updateSubtotal() {
    const select = document.getElementById("salesProduct");
    const qty = document.getElementById("salesQty");

    if (!select || !qty) return;

    const p = products.find(item => item.id == select.value);

    const subtotal = p
        ? p.harga * Math.max(0, Number(qty.value))
        : 0;

    document.getElementById("subtotalPreview").textContent =
        rupiah(subtotal);
}

// Mengaktifkan proses transaksi penjualan.
function initSalesPage() {
    const form = document.getElementById("salesForm");

    if (!form) return;

    renderProductOptions();
    updateSubtotal();

    // Memperbarui subtotal saat produk atau jumlah berubah.
    document.getElementById("salesProduct").addEventListener(
        "change",
        updateSubtotal
    );

    document.getElementById("salesQty").addEventListener(
        "input",
        updateSubtotal
    );

    // EventListener untuk menyimpan transaksi.
    form.addEventListener("submit", event => {
        event.preventDefault();

        const customer = document.getElementById("customerName").value.trim();

        const product = products.find(
            p => p.id == document.getElementById("salesProduct").value
        );

        const qty = Number(document.getElementById("salesQty").value);
        const payment = document.getElementById("paymentMethod").value;

        // Memeriksa kelengkapan data transaksi.
        if (
            !customer ||
            !product ||
            !Number.isInteger(qty) ||
            qty < 1
        ) {
            setMessage(
                "salesMessage",
                "Lengkapi data transaksi dengan benar.",
                true
            );
            return;
        }

        // Memastikan jumlah pembelian tidak melebihi stok.
        if (qty > product.stok) {
            setMessage(
                "salesMessage",
                `Stok tidak mencukupi. Stok tersedia: ${product.stok}.`,
                true
            );
            return;
        }

        const total = product.harga * qty;

        // Menambahkan data transaksi baru.
        transactions.push({
            id: "TRX" + Date.now().toString().slice(-7),
            tanggal: new Date().toLocaleString("id-ID"),
            pelanggan: customer,
            produk: product.nama,
            jumlah: qty,
            pembayaran: payment,
            total
        });

        // Mengurangi stok setelah transaksi berhasil.
        product.stok -= qty;

        saveData("cs_products", products);
        saveData("cs_transactions", transactions);

        // Mengosongkan form dan memperbarui pilihan produk.
        form.reset();

        document.getElementById("salesQty").value = 1;

        renderProductOptions();
        updateSubtotal();

        setMessage(
            "salesMessage",
            `Transaksi berhasil disimpan. Total pembayaran ${rupiah(total)}.`
        );
    });
}

// ============================================================
// 6. LAPORAN PENJUALAN
// ============================================================

// Menampilkan jumlah transaksi, unit terjual, dan pendapatan.
function renderReport() {
    const body = document.getElementById("reportTable");

    if (!body) return;

    // Menghitung total unit barang yang terjual.
    const units = transactions.reduce(
        (sum, transaction) => sum + transaction.jumlah,
        0
    );

    // Menghitung total pendapatan.
    const revenue = transactions.reduce(
        (sum, transaction) => sum + transaction.total,
        0
    );

    document.getElementById("reportCount").textContent =
        transactions.length;

    document.getElementById("unitsSold").textContent = units;
    document.getElementById("revenue").textContent = rupiah(revenue);

    // Menampilkan riwayat transaksi terbaru.
    body.innerHTML = transactions
        .slice()
        .reverse()
        .map(t => `
            <tr>
                <td><strong>${t.id}</strong></td>
                <td>${t.tanggal}</td>
                <td>${escapeHTML(t.pelanggan)}</td>
                <td>${escapeHTML(t.produk)}</td>
                <td>${t.jumlah}</td>
                <td>${escapeHTML(t.pembayaran)}</td>
                <td><strong>${rupiah(t.total)}</strong></td>
            </tr>
        `).join("") || `
            <tr>
                <td colspan="7" class="empty-state">
                    Belum ada data transaksi.
                </td>
            </tr>
        `;
}

// ============================================================
// 7. INISIALISASI APLIKASI
// DOMContentLoaded memastikan elemen HTML sudah siap digunakan.
// ============================================================

document.addEventListener("DOMContentLoaded", () => {
    // Menjalankan fungsi sesuai halaman yang sedang dibuka.
    renderDashboard();
    initProductPage();
    initSalesPage();
    renderReport();

    // Mengaktifkan tombol menu navigasi.
    const menu = document.getElementById("menuToggle");
    const nav = document.getElementById("mainNav");

    if (menu && nav) {
        menu.addEventListener("click", () => {
            nav.classList.toggle("open");
        });
    }

    // Mengaktifkan tombol cetak laporan.
    const print = document.getElementById("printReport");

    if (print) {
        print.addEventListener("click", () => {
            window.print();
        });
    }

    // Menghapus riwayat transaksi setelah konfirmasi.
    const clear = document.getElementById("clearTransactions");

    if (clear) {
        clear.addEventListener("click", () => {
            const confirmed = confirm(
                "Hapus seluruh riwayat transaksi? Data stok tidak akan dikembalikan."
            );

            if (confirmed) {
                transactions = [];

                saveData("cs_transactions", transactions);
                renderReport();
            }
        });
    }
});

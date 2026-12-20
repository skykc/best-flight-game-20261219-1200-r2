// SENJA RUNWAY AGUNG — briefing tertulis 18 sortie.
// Ditampilkan di frame briefing (tombol H) sebelum tiap sortie:
// cerita karung, bahaya rute, dan saran fuel planner.

export const SORTIE_BRIEFINGS = [
  {
    n: 1, headline: 'Surat pertama musim hujan',
    story: 'Kantor pos Makassar menitipkan surat dinas dan vaksin dingin untuk Ambon. Sel hujan di atas Laut Banda adalah ujian pertama kurir baru.',
    hazard: 'Sel hujan 42 mm, turbulensi sedang di 9.500 ft',
    tip: 'Fuel planner: 980 km perlu ±720 L; bingo jangan disentuh.',
  },
  {
    n: 2, headline: 'Karung basah dari Kendari',
    story: 'Paket dagang dan dokumen tanah menunggu di Ambon. Landasan Kendari tergenang sejak subuh dan belum surut.',
    hazard: 'Genangan 3 cm, risiko aquaplaning saat sentuhan',
    tip: 'Rem cakram ganda memangkas jarak rem basah 28%.',
  },
  {
    n: 3, headline: 'Vaksin untuk Ternate',
    story: 'Rantai dingin vaksin hanya bertahan 95 menit sejak keluar gudang. Udara dingin di ketinggian adalah kulkas gratis.',
    hazard: 'Mesin kerja keras di 12.500 ft, oksigen tipis',
    tip: 'Ruang dingin vaksin menambah rantai dingin 120 menit.',
  },
  {
    n: 4, headline: 'Benih padi ke Gorontalo',
    story: '640 kg benih unggul harus tiba sebelum musim tanam. Landasan Gorontalo hanya 1.100 meter.',
    hazard: 'Muatan berat + landasan pendek = margin tipis',
    tip: 'Flaps Fowler menurunkan stall 8 kt untuk sentuhan pelan.',
  },
  {
    n: 5, headline: 'Surat lebaran Palu',
    story: 'Kartu lebaran dan parcel keluarga dari Gorontalo. Petir berkumpul di celah Teluk Tomini sore ini.',
    hazard: 'Petir celah, turbulensi rendah menghantam ekor',
    tip: 'Perisai ekor anti-gust memangkas damage ekor 40%.',
  },
  {
    n: 6, headline: 'Final musim hujan: Manado',
    story: 'Obat dan surat prioritas provinsi. Front Selat Makassar menutup jalur dalam hitungan menit — ini sortie penentu musim.',
    hazard: 'Front menutup, bingo fuel, sayap sudah babak belur',
    tip: 'Baca panel DECISION: bonus +10% lawan sayap +15%.',
  },
  {
    n: 7, headline: 'Kopi Toraja ke Balikpapan',
    story: '700 kg kopi arabika sangrai untuk pasar Kalimantan. Lereng Gunung Klabat menyemburkan downdraught 1.800 fpm.',
    hazard: 'Downdraught lereng vulkanik, mesin panas',
    tip: 'Pendingin oli besar: full throttle aman 2x lebih lama.',
  },
  {
    n: 8, headline: 'Suku cadang ke Denpasar',
    story: 'Feri penyeberangan menunggu suku cadang ini. Ngurah Rai crosswind 24 kt gusting 31 sore ini.',
    hazard: 'Crosswind ekstrem, crab landing membebani roda',
    tip: 'Go-around bijak adalah feat karier — bukan kekalahan.',
  },
  {
    n: 9, headline: 'Tenun ikat Labuan Bajo',
    story: 'Tenun ikat Flores untuk galeri wisata. Angin Monsun Flores menguat dari selatan.',
    hazard: 'Monsun 33 kt, semprotan garam di baling-baling',
    tip: 'Camar Flores menelan gust dengan sayap lenturnya.',
  },
  {
    n: 10, headline: 'Ikan asin ke Kupang',
    story: 'Ikan asin dan garam rakyat, muatan berbau tapi bayaran jujur. Landasan Kupang crosswind 21 kt.',
    hazard: 'Sentuhan pelan di bawah 90 kt memberi bonus musim',
    tip: 'Target 78 kt dengan flaps penuh; jaga stall margin.',
  },
  {
    n: 11, headline: 'Dokumen tambang Sorong',
    story: 'Dokumen tambang dan peta geologi, 1.240 km melintasi Badai Arafura. Sortie terpanjang musim angin gunung.',
    hazard: 'Sel petir Arafura, fuel planner kritis bila memutar',
    tip: 'Tangki perut +320 L membuat memutar tetap aman.',
  },
  {
    n: 12, headline: 'Final angin gunung: Jayapura',
    story: 'Peralatan puskesmas pegunungan. Kabut Jayawijaya menutup celah; sungai adalah satu-satunya panduan.',
    hazard: 'Kabut celah 300 m, tebing di kedua sisi jalur sungai',
    tip: 'ILS + glidepath membuka final di kabut 300 m.',
  },
  {
    n: 13, headline: 'Fajar pertama di Biak',
    story: 'Surat fajar dan koran pagi harus tiba sebelum matahari penuh. Kabut fajar menekan visibilitas ke 400 m.',
    hazard: 'Kabut fajar, lampu landasan wajib menyala',
    tip: 'Fajar Buta FB-2 lahir untuk sortie seperti ini.',
  },
  {
    n: 14, headline: 'Cokelat Nabire',
    story: 'Biji kakao fermentasi dari Biak. Landasan tanah Nabire lembek setelah hujan malam.',
    hazard: 'Roda amblas di tanah lembek',
    tip: 'Ban lumpur lebar: landasan tanah tidak amblas.',
  },
  {
    n: 15, headline: 'Emas surat Timika',
    story: 'Dokumen tambang tersegel, tidak boleh telat dibuka. Cumulonimbus berdiri di atas Mimika.',
    hazard: 'Dua sel cumulonimbus, celah sempit di antaranya',
    tip: 'Radar cuaca kecil melihat sel hujan dari 60 km.',
  },
  {
    n: 16, headline: 'Sagu Merauke',
    story: 'Sagu dan surat perbatasan ke ujung timur Nusantara. Rawa kabut menyelimuti final Merauke.',
    hazard: 'Kabut rawa, serangga menempel di baling-baling',
    tip: 'Bonus fajar +9% untuk yang berani rendah.',
  },
  {
    n: 17, headline: 'Balik ke Mataram',
    story: 'Arsip musim dan oleh-oleh pos, 1.390 km — jarak terpanjang seluruh kampanye. Bingo fuel sangat ketat.',
    hazard: 'Lean mixture memanaskan mesin; singgah memakan tenggat',
    tip: 'Raja Senja RS-12: tangki 1.900 L, bingo selalu lega.',
  },
  {
    n: 18, headline: 'Pulang senja ke Makassar',
    story: 'Karung terakhir: surat dari seluruh Nusantara, pulang ke Makassar saat senja. Front terakhir menunggu di selat.',
    hazard: 'Front Selat Makassar, sayap lelah 17 sortie',
    tip: 'Bonus senja +20%. Legenda Runway Agung menanti.',
  },
];

export function briefingFor(sortieNumber) {
  return SORTIE_BRIEFINGS.find((b) => b.n === sortieNumber) || SORTIE_BRIEFINGS[0];
}

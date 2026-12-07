/* Text the scripts write into the page, in each language the site is published in. <html lang> picks the set.
   Text written in the HTML itself is translated in scripts/i18n/id.mjs instead. */
(() => {
  const text = {
    en: {
      openSpout: 'Open spout',
      closeSpout: 'Close spout',
      fitNote: (drawn, listed) => `Illustrative shape · spout drawn at ${drawn} mm to fit this bag (listed: ${listed} mm)`,
      notSure: 'Not sure yet',
      position: { Side: 'Side', Center: 'Center' },
      notImage: 'That file is not a PNG, JPG or WebP image. Choose another.',
      showing: name => `Showing ${name} on the bag. Use the sliders under the 3D view to size and place it.`,
      cannotOpen: 'That image could not be opened. Try a different file.',
      removed: 'Image removed.',
      saved: 'Preview picture saved to your downloads. Attach it to your WhatsApp message.',
      designMessage: (bag, film) => `Hello REPACK, I would like to print my design on the ${bag}, on ${film} film. ` +
        'I have a preview picture to attach. Could we go through the minimum order and pricing?',
      guideTitle: bag => `REPACK: ${bag}, artwork size guide`,
      guideSubtitle: 'Place your artwork inside the shaded area on each face: between the side seals, above the bottom gusset.',
      front: 'Front',
      back: 'Back',
      artworkArea: 'Artwork area',
      artworkWhere: 'Between the side seals',
      sealLabel: 'Side seal',
      gussetLabel: 'Bottom gusset, not printed',
      guideNotes: (position, handle) => [
        'Artwork area (shaded): inside the side seals, from the top edge down to the bottom gusset. The gusset is not printed.',
        `Spout: ${position}. Keep important artwork clear of the spout.`,
        ...(handle ? ['Keep important artwork clear of the carry handle cut-out.'] : []),
        'Drawing not to scale. Our sales team will confirm exact artwork sizes before printing.'
      ],
      required: 'Please enter this information.',
      enquiry: {
        greeting: 'Hello REPACK, I would like to ask about your spout bags.',
        bag: 'Bag', filling: 'Filling', quantity: 'Quantity', name: 'Name', phone: 'Phone / WhatsApp', email: 'Email', notes: 'Notes',
        toConfirm: 'To confirm', notGiven: 'Not given', none: 'None',
        subject: 'Spout bag enquiry',
        ready: 'Your enquiry is ready. Choose how to send it. Nothing has been sent yet.'
      }
    },
    id: {
      openSpout: 'Buka spout',
      closeSpout: 'Tutup spout',
      fitNote: (drawn, listed) => `Bentuk ilustrasi · spout digambar ${drawn} mm agar muat di model ini (tercantum: ${listed} mm)`,
      notSure: 'Belum yakin',
      position: { Side: 'Samping', Center: 'Tengah' },
      notImage: 'File itu bukan gambar PNG, JPG, atau WebP. Pilih file lain.',
      showing: name => `Menampilkan ${name} di kemasan. Gunakan slider di bawah tampilan 3D untuk mengatur ukuran dan posisinya.`,
      cannotOpen: 'Gambar itu tidak bisa dibuka. Coba file lain.',
      removed: 'Gambar dihapus.',
      saved: 'Gambar pratinjau sudah tersimpan di folder unduhan. Lampirkan ke pesan WhatsApp Anda.',
      designMessage: (bag, film) => `Halo REPACK, saya ingin mencetak desain saya di ${bag} dengan film ${film}. ` +
        'Saya punya gambar pratinjau untuk dilampirkan. Bisa kita bahas jumlah minimum pesanan dan harganya?',
      guideTitle: bag => `REPACK: ${bag}, panduan ukuran desain`,
      guideSubtitle: 'Letakkan desain Anda di dalam area yang diarsir di setiap sisi: di antara seal samping, di atas gusset bawah.',
      front: 'Depan',
      back: 'Belakang',
      artworkArea: 'Area desain',
      artworkWhere: 'Di antara seal samping',
      sealLabel: 'Seal samping',
      gussetLabel: 'Gusset bawah, tidak dicetak',
      guideNotes: (position, handle) => [
        'Area desain (diarsir): di dalam seal samping, dari tepi atas sampai gusset bawah. Gusset tidak dicetak.',
        `Spout: ${position}. Jangan letakkan bagian penting desain di dekat spout.`,
        ...(handle ? ['Jangan letakkan bagian penting desain di dekat lubang pegangan.'] : []),
        'Gambar tidak sesuai skala. Tim sales kami akan mengonfirmasi ukuran desain yang tepat sebelum dicetak.'
      ],
      required: 'Mohon isi kolom ini.',
      enquiry: {
        greeting: 'Halo REPACK, saya ingin bertanya tentang spout pouch Anda.',
        bag: 'Model', filling: 'Isi', quantity: 'Jumlah', name: 'Nama', phone: 'Telepon / WhatsApp', email: 'Email', notes: 'Catatan',
        toConfirm: 'Akan dikonfirmasi', notGiven: 'Tidak diisi', none: 'Tidak ada',
        subject: 'Pertanyaan spout pouch',
        ready: 'Pertanyaan Anda sudah siap. Pilih cara mengirimnya. Belum ada yang terkirim.'
      }
    }
  };
  window.RepackText = text[document.documentElement.lang.slice(0, 2)] || text.en;
})();

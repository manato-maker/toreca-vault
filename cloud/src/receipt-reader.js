// Image files never become form fields. Only text reviewed by the owner can be posted.
const photo = document.querySelector('#receipt-photo');
const notice = document.querySelector('#receipt-status');
const text = document.querySelector('textarea[name="text"]');
photo.addEventListener('change', async () => {
  const file = photo.files[0];
  if (!file) return;
  photo.disabled = true;
  let worker;
  try {
    if (file.size > 16 * 1024 * 1024) throw new Error('size');
    notice.textContent = '端末で読み取り中…';
    const image = await createImageBitmap(file);
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 2400 / Math.max(image.width,image.height));
    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);
    const context = canvas.getContext('2d');
    context.fillStyle = 'white';
    context.fillRect(0,0,canvas.width,canvas.height);
    context.drawImage(image,0,0,canvas.width,canvas.height);
    image.close();
    const base = location.origin + '/app/receipt/';
    worker = await Tesseract.createWorker('jpn',1,{
      workerPath:base + 'worker.min.js', workerBlobURL:false,
      corePath:base + 'core.js', langPath:base, cacheMethod:'none'
    });
    const result = await worker.recognize(canvas);
    const value = result.data.text.trim();
    if (!value) throw new Error('empty');
    document.querySelector('#from-photo').value = 'yes';
    text.value = value;
    notice.textContent = '必要な商品1行と店舗・日付だけを残し、会員番号などを削除してから入力欄に反映してください。';
  } catch {
    notice.textContent = '読み取れませんでした。文字を入力するか、商品部分を大きく撮ってください。';
  } finally {
    photo.disabled = false;
    photo.value = '';
    if (worker) await worker.terminate();
  }
});

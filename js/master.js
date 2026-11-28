/* =========================
   کالاهای ثابت پروژه
========================= */
const PRODUCTS = [
  { id:'toyota-5w30',    name:'Toyota 5W-30',    note:'روغن موتور تویوتا', defaultAed:138 },
  { id:'lexus-5w40',     name:'Lexus 5W-40',     note:'روغن موتور لکسوس', defaultAed:140 },
  { id:'toyota-atf-ws',  name:'Toyota ATF WS',   note:'روغن گیربکس اتوماتیک', defaultAed:214 },
  { id:'toyota-coolant', name:'Toyota Coolant',  note:'مایع خنک‌کننده', defaultAed:114 },
  { id:'toyota-20w50',   name:'Toyota 20W-50',   note:'روغن موتور تویوتا', defaultAed:82 }
];

/* =========================
   کلیدهای Local Storage
========================= */
const STORAGE_PRICES = 'amir_oil_prices_v3';
const STORAGE_RATE = 'amir_aed_rate_toman_v3';
const STORAGE_RATE_DATE = 'amir_aed_rate_date_v3';

/* =========================
   ابزارهای عمومی
========================= */
function faNumber(n){
  return Number(n || 0).toLocaleString('fa-IR');
}

function enNumber(n){
  return Number(n || 0).toLocaleString('en-US');
}

function onlyDigits(value){
  return String(value || '').replace(/[^\d]/g,'');
}

function storageAvailable(){
  try{
    const key='__ls_test__';
    localStorage.setItem(key,'1');
    localStorage.removeItem(key);
    return true;
  }catch(e){
    return false;
  }
}

/* =========================
   نرخ درهم
========================= */
function getRate(){
  if(!storageAvailable()) return 0;
  return Number(localStorage.getItem(STORAGE_RATE) || 0);
}

function formatRateInput(el){
  const raw = onlyDigits(el.value);
  el.value = raw ? Number(raw).toLocaleString('en-US') : '';
}

function saveRate(){
  const el = document.getElementById('rateInput');
  const value = Number(onlyDigits(el.value));

  if(!value || value <= 0){
    alert('نرخ معتبر درهم را به تومان وارد کنید.');
    el.focus();
    return;
  }

  if(!storageAvailable()){
    alert('Local Storage در این مرورگر در دسترس نیست.');
    return;
  }

  localStorage.setItem(STORAGE_RATE,String(value));
  localStorage.setItem(STORAGE_RATE_DATE,new Date().toISOString());
  render();
}

function clearRate(){
  if(!storageAvailable()) return;
  localStorage.removeItem(STORAGE_RATE);
  localStorage.removeItem(STORAGE_RATE_DATE);
  render();
}

/* =========================
   قیمت محصولات
========================= */
function getPrices(){
  if(!storageAvailable()) return {};
  try{
    return JSON.parse(localStorage.getItem(STORAGE_PRICES) || '{}');
  }catch(e){
    return {};
  }
}

function setPrices(data){
  if(!storageAvailable()){
    alert('Local Storage در این مرورگر در دسترس نیست.');
    return false;
  }
  localStorage.setItem(STORAGE_PRICES,JSON.stringify(data));
  return true;
}

function saveProductPrice(productId){
  const el = document.getElementById('price-' + productId);
  const value = Number(el.value);

  if(!value || value <= 0){
    alert('قیمت درهم این کالا را وارد کنید.');
    el.focus();
    return;
  }

  const prices = getPrices();

  prices[productId] = {
    aed:value,
    updatedAt:new Date().toISOString()
  };

  if(setPrices(prices)){
    render();
  }
}

function clearProductPrice(productId){
  const prices = getPrices();
  delete prices[productId];
  setPrices(prices);
  render();
}

function clearAllPrices(){
  if(!confirm('همه قیمت‌های ذخیره‌شده پاک شوند؟')) return;
  if(storageAvailable()){
    localStorage.removeItem(STORAGE_PRICES);
  }
  render();
}

/* =========================
   رندر
========================= */
function render(){
  const body = document.getElementById('productsBody');
  const prices = getPrices();
  const rate = getRate();

  document.getElementById('productCount').textContent = faNumber(PRODUCTS.length);

  const pricedCount = PRODUCTS.filter(p => {
    const saved = prices[p.id];
    return saved && saved.aed;
  }).length;

  document.getElementById('pricedCount').textContent = faNumber(pricedCount);
  document.getElementById('activeRate').textContent = rate ? faNumber(rate) : '—';

  const rateInput = document.getElementById('rateInput');
  rateInput.value = rate ? enNumber(rate) : '';

  let dateText='—';
  if(storageAvailable()){
    const savedDate=localStorage.getItem(STORAGE_RATE_DATE);
    if(savedDate){
      dateText=new Date(savedDate).toLocaleString('fa-IR');
    }
  }

  document.getElementById('rateStatus').textContent =
    'آخرین بروزرسانی نرخ: ' + dateText +
    (storageAvailable() ? '' : ' | Local Storage در دسترس نیست');

  body.innerHTML = PRODUCTS.map(product => {
    const saved = prices[product.id];

    // اگر قیمت قبلاً ذخیره شده باشد همان نمایش داده می‌شود؛
    // در اولین اجرا قیمت پیش‌فرض داخل کد نمایش داده می‌شود.
    const aed = saved && saved.aed ? Number(saved.aed) : Number(product.defaultAed);

    const toman = rate && aed ? Math.round(rate * aed) : 0;
    const rial = toman ? toman * 10 : 0;

    const savedBadge = saved && saved.aed
      ? '<div class="saved"><span class="dot"></span>ذخیره شده</div>'
      : '<div class="small" style="margin-top:4px">قیمت پیش‌فرض</div>';

    return `
      <tr>
        <td>
          <div class="product-name">${product.name}</div>
          ${savedBadge}
        </td>

        <td class="small">${product.note}</td>

        <td>
          <input
            class="aed-input"
            id="price-${product.id}"
            type="number"
            min="0"
            step="0.01"
            value="${aed}"
          >
        </td>

        <td>
          <div class="result-main">${toman ? faNumber(toman) : '—'}</div>
          <div class="result-secondary">تومان</div>
        </td>

        <td>
          <div class="result-secondary">${rial ? faNumber(rial) : '—'} ریال</div>
        </td>

        <td>
          <div class="actions">
            <button class="btn-gold" onclick="saveProductPrice('${product.id}')">ذخیره قیمت</button>
            <button class="btn-light" onclick="clearProductPrice('${product.id}')">بازنشانی</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

render();
/* TICKR Store Customization add-on
   Load this file AFTER the existing inline application script.
   Uses existing globals: db and isAdmin.
*/
(() => {
  const defaults = {
    brand_name: "TICKR",
    tagline: "TIMELESS STYLE",
    hero_kicker: "DISCOVER YOUR TIME",
    hero_title: "TICKR",
    hero_text: "أناقة تبدأ من التفاصيل. اكتشف تشكيلتنا المختارة من الساعات التي تضيف لمسة مميزة لكل إطلالة.",
    hero_button: "تسوق الآن",
    hero_image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1800&q=85",
    products_title: "مختارات TICKR",
    products_subtitle: "اكتشف أحدث المنتجات",
    about_title: "Why TICKR",
    about_subtitle: "تجربة تسوق بسيطة وأنيقة",
    feature1_title: "اختيارات مميزة",
    feature1_text: "منتجات مختارة بعناية لتناسب أسلوبك.",
    feature2_title: "طلب سهل",
    feature2_text: "اطلب منتجك بسهولة من خلال الموقع.",
    feature3_title: "توسع مستمر",
    feature3_text: "سنضيف فئات جديدة من المنتجات قريبًا.",
    bg_color: "#0b0b0b",
    panel_color: "#141414",
    gold_color: "#c8a45d",
    text_color: "#f4efe5"
  };

  const fields = [
    ["brand_name","اسم المتجر"],["tagline","الشعار النصي"],
    ["hero_kicker","النص الصغير أعلى البانر"],["hero_title","عنوان البانر"],
    ["hero_text","وصف البانر"],["hero_button","نص زر البانر"],
    ["hero_image","رابط صورة البانر"],["products_title","عنوان قسم المنتجات"],
    ["products_subtitle","وصف قسم المنتجات"],["about_title","عنوان قسم المميزات"],
    ["about_subtitle","وصف قسم المميزات"],["feature1_title","عنوان الميزة الأولى"],
    ["feature1_text","وصف الميزة الأولى"],["feature2_title","عنوان الميزة الثانية"],
    ["feature2_text","وصف الميزة الثانية"],["feature3_title","عنوان الميزة الثالثة"],
    ["feature3_text","وصف الميزة الثالثة"]
  ];
  const colors = [["bg_color","لون الخلفية"],["panel_color","لون البطاقات"],["gold_color","اللون الذهبي"],["text_color","لون النص"]];

  function apply(s) {
    const v = {...defaults, ...(s || {})};
    const hero = document.querySelector(".hero");
    if (hero) hero.style.backgroundImage =
      `linear-gradient(90deg,#080808e8,#08080880),url("${String(v.hero_image).replace(/["\\]/g,"")}")`;
    const setText = (sel, value) => { const el=document.querySelector(sel); if(el) el.textContent=value ?? ""; };
    setText(".nav .logo", v.brand_name);
    setText(".nav .tag", v.tagline);
    setText(".hero small", v.hero_kicker);
    setText(".hero h1", v.hero_title);
    setText(".hero p", v.hero_text);
    setText(".hero a.btn", v.hero_button);
    setText("#products .sectionhead h2", v.products_title);
    setText("#products .sectionhead p", v.products_subtitle);
    setText("#about .sectionhead h2", v.about_title);
    setText("#about .sectionhead p", v.about_subtitle);
    const feats=document.querySelectorAll("#about .feature");
    [1,2,3].forEach((n,i)=>{
      if(feats[i]) {
        const b=feats[i].querySelector("b"), span=feats[i].querySelector("span");
        if(b)b.textContent=v[`feature${n}_title`];
        if(span)span.textContent=v[`feature${n}_text`];
      }
    });
    document.documentElement.style.setProperty("--bg",v.bg_color);
    document.documentElement.style.setProperty("--panel",v.panel_color);
    document.documentElement.style.setProperty("--gold",v.gold_color);
    document.documentElement.style.setProperty("--cream",v.text_color);
    document.querySelectorAll(".footlogo").forEach(el=>el.textContent=v.brand_name);
    const foot=document.querySelector("footer div:nth-child(2)");
    if(foot)foot.textContent=v.tagline;
  }

  async function loadSettings() {
    const {data,error}=await db.from("store_settings").select("settings").eq("id",1).maybeSingle();
    if(error){console.warn("TICKR settings:",error.message);return;}
    apply(data?.settings || defaults);
  }

  function addPanel() {
    const bar=document.getElementById("adminbar");
    if(!bar || bar.querySelector("#openStoreCustomization")) return;
    const btn=document.createElement("button");
    btn.id="openStoreCustomization"; btn.className="btn outline";
    btn.textContent="تخصيص المتجر";
    btn.addEventListener("click",openEditor);
    const logout=bar.querySelector('button[onclick="logout()"]');
    bar.insertBefore(btn,logout || null);

    const overlay=document.createElement("div");
    overlay.className="overlay"; overlay.id="storeCustomizationModal";
    overlay.innerHTML=`<div class="modal" style="width:min(760px,100%)">
      <button class="close" type="button" id="closeStoreCustomization">×</button>
      <h2>تخصيص متجر TICKR</h2>
      <p class="hint">عدّل النصوص والصورة والألوان، ثم احفظ التغييرات.</p>
      <div class="row" id="customTextFields"></div>
      <h3 style="color:var(--gold)">ألوان المتجر</h3>
      <div class="row" id="customColorFields"></div>
      <button class="btn" type="button" id="saveStoreCustomization">حفظ التغييرات</button>
      <div class="status" id="customizationStatus"></div>
    </div>`;
    document.body.appendChild(overlay);
    document.getElementById("closeStoreCustomization").onclick=()=>overlay.style.display="none";

    const makeField=([key,label]) => {
      if(key==="hero_image") return `<div style="grid-column:1/-1">
        <label>رابط صورة البانر (اختياري)</label>
        <input data-setting="hero_image" type="url" placeholder="https://..." />
        <label style="margin-top:10px">أو اختر صورة من الآيفون</label>
        <input id="heroImageFile" type="file" accept="image/*" />
        <small style="display:block;opacity:.75;margin-top:5px">الصورة المختارة تُرفع إلى مساحة صور المتجر عند الضغط على حفظ. الحد الأقصى 8 ميجابايت.</small>
      </div>`;
      return `<div><label>${label}</label><input data-setting="${key}" type="text" /></div>`;
    };
    document.getElementById("customTextFields").innerHTML=fields.map(makeField).join("");
    document.getElementById("customColorFields").innerHTML=colors.map(([key,label])=>`<div><label>${label}</label><input data-setting="${key}" type="color" /></div>`).join("");
    document.getElementById("saveStoreCustomization").onclick=saveSettings;
  }

  async function openEditor() {
    if(!isAdmin) return alert("سجل دخول المدير أولاً");
    const box=document.getElementById("storeCustomizationModal");
    box.style.display="flex";
    const status=document.getElementById("customizationStatus");
    status.textContent="جارٍ تحميل الإعدادات...";
    const {data,error}=await db.from("store_settings").select("settings").eq("id",1).maybeSingle();
    if(error){status.textContent="تعذر تحميل الإعدادات: "+error.message;return;}
    const v={...defaults,...(data?.settings||{})};
    box.querySelectorAll("[data-setting]").forEach(el=>el.value=v[el.dataset.setting] ?? (el.type==="color"?"#000000":""));
    document.getElementById("heroImageFile").value="";
    status.textContent="";
  }

  async function saveSettings() {
    if(!isAdmin) return alert("سجل دخول المدير أولاً");
    const status=document.getElementById("customizationStatus");
    const values={};
    document.querySelectorAll("#storeCustomizationModal [data-setting]").forEach(el=>values[el.dataset.setting]=el.value.trim());

    const file=document.getElementById("heroImageFile")?.files?.[0];
    if(file) {
      if(!file.type.startsWith("image/")) { status.textContent="من فضلك اختر ملف صورة فقط."; return; }
      if(file.size > 8*1024*1024) { status.textContent="حجم الصورة أكبر من 8 ميجابايت. اختر صورة أصغر."; return; }
    }
    if(values.hero_image && !/^https:\/\/\S+/i.test(values.hero_image)){
      status.textContent="رابط صورة البانر يجب أن يبدأ بـ https://"; return;
    }

    status.textContent="جارٍ حفظ التغييرات...";
    if(file) {
      status.textContent="جارٍ رفع صورة البانر...";
      const ext=(file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g,"") || "jpg";
      const path=`store-banner/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
      const {error:uploadError}=await db.storage.from("product-images").upload(path,file,{cacheControl:"3600",upsert:false,contentType:file.type});
      if(uploadError){status.textContent="فشل رفع الصورة: "+uploadError.message;return;}
      const {data:urlData}=db.storage.from("product-images").getPublicUrl(path);
      if(!urlData?.publicUrl){status.textContent="تم رفع الصورة لكن تعذر إنشاء رابطها.";return;}
      values.hero_image=urlData.publicUrl;
    }

    const {error}=await db.from("store_settings").upsert({id:1,settings:values,updated_at:new Date().toISOString()},{onConflict:"id"});
    if(error){status.textContent="فشل الحفظ: "+error.message;return;}
    apply(values);
    status.textContent="تم حفظ التغييرات وتطبيقها بنجاح.";
  }

  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",()=>{addPanel();loadSettings();});
  else {addPanel();loadSettings();}
  window.addEventListener("supabase:login",addPanel);
})();

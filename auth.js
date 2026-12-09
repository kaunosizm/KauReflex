(()=>{
"use strict";
const U="https://vqmwhzrcosxkrcxrzgeh.supabase.co";
const K="sb_publishable_RUvdJnlkY45aJhoBymHK_g_6MZamTRt";
const ADMIN="heraklesroblox@gmail.com";
const db=window.supabase.createClient(U,K);
const $=id=>document.getElementById(id);
let mode=new URLSearchParams(location.search).get("mode")==="register"?"register":"login";

function draw(){
  const registering=mode==="register";
  $("auth-email").type="text";
  $("auth-email").inputMode=registering?"email":"text";
  $("auth-email").autocomplete=registering?"email":"username";
  $("auth-email").placeholder=registering?"ornek@mail.com":"E-posta veya Yönetici";
  $("auth-title").textContent=registering?"Hesap oluştur":"Giriş yap";
  $("auth-description").textContent=registering?"KAUNOS DIST sanatçı hesabını oluştur.":"Hesabına giriş yaparak devam et.";
  $("login-tab").classList.toggle("active",!registering);
  $("register-tab").classList.toggle("active",registering);
  $("username-wrap").hidden=!registering;
  $("auth-username").required=registering;
  $("auth-error").textContent="";
  $("auth-submit").textContent=registering?"Hesap oluştur":"Giriş yap";
}
function friendlyError(err){
  const code=String(err?.code||err?.error_code||"").toLowerCase();
  const msg=String(err?.message||"").toLowerCase();
  if(code==="23505"||msg.includes("username_taken")||msg.includes("bu kullanıcı adı zaten alınmış"))
    return "Bu kullanıcı adı zaten alınmış. Lütfen başka bir kullanıcı adı seç.";
  if(code==="email_address_invalid"||msg.includes("invalid email")||msg.includes("email address is invalid"))
    return "Geçerli bir e-posta adresi gir. Örnek: ad@gmail.com";
  if(code==="email_exists"||code==="user_already_exists"||msg.includes("already registered"))
    return "Bu e-posta adresi zaten kayıtlı. Giriş yapmayı deneyebilirsin.";
  if(code==="weak_password"||msg.includes("password should be"))
    return "Şifren en az 8 karakter olmalı.";
  if(code==="unexpected_failure"&&err?.status>=500)
    return "Kayıt sırasında sunucu tarafında bir hata oluştu. Kullanıcı adının boşta olduğundan emin olup tekrar dene.";
  return err?.message||"İşlem başarısız. Lütfen tekrar dene.";
}
$("login-tab").onclick=()=>{mode="login";draw()};
$("register-tab").onclick=()=>{mode="register";draw()};
$("auth-form").onsubmit=async e=>{
  e.preventDefault();
  const b=$("auth-submit");
  b.disabled=true;
  $("auth-error").textContent="";
  try{
    let value=$("auth-email").value.trim().toLowerCase();
    const pw=$("auth-password").value;
    if(mode==="register"){
      const un=$("auth-username").value.trim().toLowerCase();
      if(!/^[a-z0-9_]{3,20}$/.test(un))
        throw Error("Kullanıcı adı 3–20 karakter olmalı; küçük harf, sayı ve _ kullan.");
      if(pw.length<8) throw Error("Şifre en az 8 karakter olmalı.");
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value))
        throw Error("Geçerli bir e-posta adresi gir. Örnek: ad@gmail.com");

      const availability=await db.from("profiles")
        .select("username")
        .ilike("username",un)
        .limit(1);
      if(availability.error) throw Error("Kullanıcı adı şu anda kontrol edilemiyor. Biraz sonra tekrar dene.");
      if(availability.data?.length)
        throw Error("Bu kullanıcı adı zaten alınmış. Lütfen başka bir kullanıcı adı seç.");

      const q=await db.auth.signUp({
        email:value,
        password:pw,
        options:{data:{username:un}}
      });
      if(q.error) throw q.error;
      if(q.data.session){
        location.replace("index.html");
      }else{
        $("auth-error").textContent="Kayıt oluşturuldu. E-posta doğrulama bağlantısını kontrol et.";
      }
    }else{
      const email=["yönetici","yonetici","admin"].includes(value)?ADMIN:value;
      if(!email.includes("@")) throw Error("E-posta adresini veya Yönetici kullanıcı adını gir.");
      const q=await db.auth.signInWithPassword({email,password:pw});
      if(q.error) throw q.error;
      location.replace("index.html");
    }
  }catch(err){
    $("auth-error").textContent=friendlyError(err);
  }finally{
    b.disabled=false;
    b.textContent=mode==="register"?"Hesap oluştur":"Giriş yap";
  }
};
draw();
})();
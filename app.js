// نموذج محلي للتجربة فقط. لا يستخدم خادماً ولا يزامن البيانات بين الأجهزة.
const $ = id => document.getElementById(id);
const USERS_KEY = "algamal_demo_users_v1";
const POSTS_KEY = "algamal_demo_posts_v1";
const INVITE = "JAMAL-7294";
let currentUser = null;

function read(key, fallback){ try{return JSON.parse(localStorage.getItem(key)) ?? fallback}catch{return fallback} }
function write(key, value){ localStorage.setItem(key, JSON.stringify(value)); }
function message(t){ $("authMessage").textContent=t; }
function showSignup(show){ $("loginBox").classList.toggle("hidden",show); $("signupBox").classList.toggle("hidden",!show); message(""); }
function showApp(user){
  currentUser=user; $("authView").classList.add("hidden"); $("feedView").classList.remove("hidden");
  $("logoutBtn").classList.remove("hidden"); $("memberName").textContent=user.name; $("memberCode").textContent=user.code; renderPosts();
}
$("showSignup").onclick=()=>showSignup(true);
$("showLogin").onclick=()=>showSignup(false);
$("signupBtn").onclick=()=>{
  const invite=$("inviteCode").value.trim(), name=$("newName").value.trim(), pass=$("newPass").value;
  if(invite!==INVITE){message("كود الدعوة غير صحيح.");return}
  if(!name||pass.length<6){message("اكتب اسمك وكلمة مرور من 6 أحرف على الأقل.");return}
  const users=read(USERS_KEY,[]);
  const code="JML-"+Math.floor(100000+Math.random()*900000);
  users.push({name,pass,code}); write(USERS_KEY,users);
  message("تم إنشاء حساب تجريبي. كود عضويتك: "+code+"، احتفظ به.");
  showSignup(false); $("loginCode").value=code; $("loginPass").value=pass;
};
$("loginBtn").onclick=()=>{
  const code=$("loginCode").value.trim(), pass=$("loginPass").value;
  const user=read(USERS_KEY,[]).find(u=>u.code===code&&u.pass===pass);
  if(!user){message("كود العضوية أو كلمة المرور غير صحيحين. أنشئ حساباً تجريبياً أولاً.");return}
  showApp(user);
};
$("logoutBtn").onclick=()=>{currentUser=null;$("feedView").classList.add("hidden");$("authView").classList.remove("hidden");$("logoutBtn").classList.add("hidden")};
$("copyCode").onclick=async()=>{try{await navigator.clipboard.writeText(currentUser.code);$("copyCode").textContent="تم النسخ"}catch{$("copyCode").textContent=currentUser.code}};
$("publishBtn").onclick=()=>{
  const text=$("postText").value.trim(), file=$("postFile").files[0];
  if(!text&&!file){alert("اكتب منشوراً أو اختر صورة/فيديو.");return}
  const posts=read(POSTS_KEY,[]);
  const addPost=media=>{posts.unshift({name:currentUser.name,code:currentUser.code,text,media,date:new Date().toLocaleString("ar-EG")});write(POSTS_KEY,posts);$("postText").value="";$("postFile").value="";renderPosts()};
  if(file){const reader=new FileReader();reader.onload=()=>addPost({type:file.type.startsWith("video")?"video":"image",data:reader.result});reader.readAsDataURL(file)}
  else addPost(null);
};
function renderPosts(){
  const posts=read(POSTS_KEY,[]); $("posts").innerHTML="";
  if(!posts.length){$("posts").innerHTML='<p class="muted">لسه مفيش منشورات. ابدأ بأول منشور تجريبي.</p>';return}
  posts.forEach(p=>{const el=document.createElement("article");el.className="post";
    const head=document.createElement("strong");head.textContent=p.name+" ";
    const date=document.createElement("small");date.textContent=p.date;
    const body=document.createElement("p");body.textContent=p.text||"";
    el.append(head,date,body);
    if(p.media){const m=document.createElement(p.media.type);m.src=p.media.data;if(p.media.type==="video")m.controls=true;else m.alt="مرفق المنشور";el.append(m)}
    $("posts").append(el);
  });
}
if("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("service-worker.js").catch(()=>{});

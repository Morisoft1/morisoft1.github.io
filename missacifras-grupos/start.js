function enter(){
 const pair=location.hash.match(/^#login=([0-9a-f-]{36})$/)
 if(pair)return GroupLogin.pair(pair[1])
 const code=location.hash.slice(1).toUpperCase()
 GroupLogin.boot(/^[A-Z2-9]{10}$/.test(code)?code:'')
}
window.addEventListener('hashchange',enter)
window.addEventListener('pageshow',e=>{if(e.persisted)enter()})
window.addEventListener('storage',e=>{if(e.key==='mcGoogleSession'||e.key===null)enter()})
enter()

(function () {
  var base = document.currentScript && document.currentScript.src.replace(/\/embed\.js.*$/, "")
  var chatbotId = document.currentScript && document.currentScript.getAttribute("data-chatbot-id")
  if (!chatbotId) return

  var container = document.createElement("div")
  container.id = "raggy-widget-root"
  container.innerHTML =
    '<style>' +
    '#rgw-launcher{position:fixed;bottom:24px;right:24px;z-index:99999;width:56px;height:56px;border-radius:50%;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 20px rgba(0,0,0,.2);transition:transform .2s}' +
    '#rgw-launcher:hover{transform:scale(1.05)}' +
    '#rgw-panel{position:fixed;bottom:90px;right:24px;z-index:99999;width:400px;height:600px;border-radius:12px;overflow:hidden;display:none;flex-direction:column;box-shadow:0 8px 40px rgba(0,0,0,.15);border:1px solid #e5e7eb;background:#fff}' +
    '#rgw-panel.open{display:flex}' +
    '#rgw-header{padding:14px 16px;color:#fff;font-weight:600;font-size:14px;display:flex;align-items:center;gap:8px}' +
    '#rgw-messages{flex:1;overflow-y:auto;padding:16px;font-size:14px}' +
    '#rgw-msg-user{text-align:right;margin-bottom:12px}' +
    '#rgw-msg-user>div{display:inline-block;background:#f3f4f6;padding:8px 14px;border-radius:16px 16px 4px 16px;max-width:80%}' +
    '#rgw-msg-bot{text-align:left;margin-bottom:12px}' +
    '#rgw-msg-bot>div{display:inline-block;background:#f9fafb;border:1px solid #e5e7eb;padding:8px 14px;border-radius:16px 16px 16px 4px;max-width:80%}' +
    '#rgw-input{display:flex;align-items:center;gap:8px;padding:12px 16px;border-top:1px solid #e5e7eb}' +
    '#rgw-input input{flex:1;border:1px solid #e5e7eb;border-radius:24px;padding:8px 14px;font-size:14px;outline:none}' +
    '#rgw-input input:focus{border-color:#8b5cf6}' +
    '#rgw-input button{width:36px;height:36px;border-radius:50%;color:#fff;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center}' +
    '#rgw-loading{text-align:center;color:#9ca3af;padding:20px;font-size:13px}' +
    '</style>' +
    '<button id="rgw-launcher">' +
    '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>' +
    '</button>' +
    '<div id="rgw-panel">' +
    '<div id="rgw-header"></div>' +
    '<div id="rgw-messages"></div>' +
    '<div id="rgw-input"><input id="rgw-input-field" placeholder="Type a message..." /><button id="rgw-send"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9"/></svg></button></div>' +
    '</div>'

  document.body.appendChild(container)

  var launcher = document.getElementById("rgw-launcher")
  var panel = document.getElementById("rgw-panel")
  var header = document.getElementById("rgw-header")
  var messages = document.getElementById("rgw-messages")
  var input = document.getElementById("rgw-input-field")
  var send = document.getElementById("rgw-send")
  var color = "#8b5cf6"
  var botName = "AI Assistant"
  var welcomeText = "Hi! How can I help you today?"

  var state = { conversationId: null, isLoading: false }

  function addMessage(role, text) {
    var div = document.createElement("div")
    div.id = "rgw-msg-" + (role === "user" ? "user" : "bot")
    div.innerHTML = "<div>" + text.replace(/\n/g, "<br>") + "</div>"
    messages.appendChild(div)
    messages.scrollTop = messages.scrollHeight
  }

  function showLoading() {
    var div = document.createElement("div")
    div.id = "rgw-loading"
    div.textContent = "Thinking..."
    messages.appendChild(div)
    messages.scrollTop = messages.scrollHeight
  }

  function hideLoading() {
    var el = document.getElementById("rgw-loading")
    if (el) el.remove()
  }

  function sendMessage() {
    var text = input.value.trim()
    if (!text || state.isLoading) return

    addMessage("user", text)
    input.value = ""
    state.isLoading = true
    showLoading()

    fetch(base + "/api/public/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chatbotId: chatbotId, message: text, conversationId: state.conversationId }),
    })
      .then(function (r) { return r.json() })
      .then(function (data) {
        hideLoading()
        if (data.answer) {
          addMessage("bot", data.answer)
          state.conversationId = data.conversationId
        }
        state.isLoading = false
      })
      .catch(function () {
        hideLoading()
        addMessage("bot", "Sorry, I couldn't process that request. Please try again.")
        state.isLoading = false
      })
  }

  launcher.addEventListener("click", function () {
    var isOpen = panel.classList.toggle("open")
    launcher.style.display = isOpen ? "none" : "flex"
  })

  send.addEventListener("click", sendMessage)
  input.addEventListener("keydown", function (e) { if (e.key === "Enter") sendMessage() })

  fetch(base + "/api/public/widget/" + chatbotId)
    .then(function (r) { return r.json() })
    .then(function (cfg) {
      color = cfg.theme === "primary" ? "#8b5cf6" : cfg.theme === "green" ? "#10b981" : "#7c3aed"
      botName = cfg.name || "AI Assistant"
      welcomeText = cfg.welcomeMessage || welcomeText
      launcher.style.background = color
      header.style.background = color
      header.innerHTML = '<span style="display:flex;align-items:center;gap:8px"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>' + botName + "</span>"
      send.style.background = color
      addMessage("bot", welcomeText)
    })
    .catch(function () {
      launcher.style.background = color
      header.style.background = color
      header.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>' + botName
      send.style.background = color
      addMessage("bot", welcomeText)
    })
})()

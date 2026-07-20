const API_KEY = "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";

let chats = JSON.parse(localStorage.getItem("lifefix_chats")) || [];
let memories = JSON.parse(localStorage.getItem("lifefix_memory")) || [];

let currentChat = [];

lfx_loadHistory();
lfx_updateMemoryPreview();




async function lfx_sendMsg() {

    const input = document.getElementById("lfx-msgInput");
    const text = input.value.trim();

    if (!text) return;

    // Show user message
    lfx_appendMessage("user", text);

    // ⭐ ADD THIS
    currentChat.push({
        role: "user",
        text: text
    });

    input.value = "";

    lfx_appendTyping();

    try {

        // const response = await fetch(
        //     `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${API_KEY}`,
        //     {
        //         method: "POST",
        //         headers: {
        //             "Content-Type": "application/json"
        //         },
        //         body: JSON.stringify({
        //             contents: [
        //                 {
        //                     parts: [
        //                         {
        //                             text: text
        //                         }
        //                     ]
        //                 }
        //             ]
        //         })
        //     }
        // );


        const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
        "Authorization": "Bearer " + API_KEY,
        "Content-Type": "application/json"
    },
    body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
            {
                role: "user",
                content: text
            }
        ],
        temperature: 0.7,
        max_tokens: 1024
    })
});

console.log(response.status);

const data = await response.json();

console.log(data);

lfx_removeTyping();

if (data.error) {
    lfx_appendMessage("ai", "❌ " + data.error.message);
    return;
}

const reply =
    data.choices?.[0]?.message?.content ||
    "Sorry, I couldn't generate a response.";

lfx_appendMessage("ai", reply);

currentChat.push({
    role: "ai",
    text: reply
});

lfx_detectMemory(text);

    } catch (error) {

        lfx_removeTyping();

        lfx_appendMessage("ai", "❌ Connection Error");

        console.error(error);
    }
}



function lfx_appendMessage(type, text) {

    const box = document.getElementById("lfx-chatBox");

    box.innerHTML += `
        <div class="lfx-message ${type}">
            <div class="lfx-bubble">${text}</div>
        </div>
    `;

    box.scrollTop = box.scrollHeight;
}

function lfx_appendTyping() {

    const box = document.getElementById("lfx-chatBox");

    box.innerHTML += `
        <div class="lfx-message ai" id="typing">
            <div class="lfx-bubble">Typing...</div>
        </div>
    `;
}

function lfx_removeTyping() {

    const typing = document.getElementById("typing");

    if (typing) typing.remove();
}



function lfx_newChat() {



    if (currentChat.length > 0) {

        const lastChat = chats[chats.length - 1];

        if (JSON.stringify(lastChat) !== JSON.stringify(currentChat)) {

            chats.push([...currentChat]);

            localStorage.setItem(
                "lifefix_chats",
                JSON.stringify(chats)
            );
        }
    }

    // Clear current chat
    currentChat = [];

    // Reload history list
    lfx_loadHistory();

    // Reset chat window
    document.getElementById("lfx-chatBox").innerHTML = `
        <div class="lfx-message ai">
            <div class="lfx-bubble">
                <strong>Hello User 👋</strong><br><br>
                I'm your premium AI assistant.<br>
                How can I help you today?
            </div>
        </div>
    `;
}


function lfx_loadHistory() {

    const list = document.getElementById("lfx-chatHistory");

    list.innerHTML = "";

    chats.forEach((chat, index) => {

        let title = "Chat " + (index + 1);

        const firstUser = chat.find(msg => msg.role === "user");

        if (firstUser) {
            title = firstUser.text.substring(0, 25) + "...";
        }

        list.innerHTML += `
            <div class="lfx-chat-item">
                <span onclick="lfx_openChat(${index})">${title}</span>
                <button onclick="lfx_deleteChat(${index})">✖</button>
            </div>
        `;
    });
}



function lfx_openChat(index) {

    currentChat = chats[index];

    const box = document.getElementById("lfx-chatBox");

    box.innerHTML = "";

    currentChat.forEach(msg => {
        lfx_appendMessage(msg.role, msg.text);
    });
}


function lfx_deleteChat(index) {

    chats.splice(index, 1);

    localStorage.setItem(
        "lifefix_chats",
        JSON.stringify(chats)
    );

    lfx_loadHistory();

    currentChat = [];

    document.getElementById("lfx-chatBox").innerHTML = `
    <div class="lfx-message ai">
        <div class="lfx-bubble">
            <strong>Hello User 👋</strong><br><br>
            I'm your premium AI assistant.
        </div>
    </div>
    `;
}



function lfx_detectMemory(text) {

    const triggers = [
        "my name is",
        "i like",
        "i love",
        "my goal",
        "i want"
    ];

    const lower = text.toLowerCase();

    for (let t of triggers) {

        if (lower.includes(t)) {

            memories.unshift(text);

            if (memories.length > 8) {
                memories.pop();
            }

            localStorage.setItem(
                "lifefix_memory",
                JSON.stringify(memories)
            );

            lfx_updateMemoryPreview();

            break;
        }
    }
}



function lfx_updateMemoryPreview() {

    const box = document.getElementById("lfx-memoryPreview");

    if (memories.length === 0) {

        box.innerHTML = "No memories yet";
        return;
    }

    box.innerHTML = memories[0];
}


document.getElementById("lfx-msgInput").addEventListener("keydown", function (e) {

    if (e.key === "Enter" && !e.shiftKey) {

        e.preventDefault();

        lfx_sendMsg();

    }

});


const input = document.getElementById("lfx-msgInput");

input.addEventListener("input", function () {

    this.style.height = "auto";

    this.style.height = this.scrollHeight + "px";

});

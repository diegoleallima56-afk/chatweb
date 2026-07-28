import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getFirestore, collection, addDoc, onSnapshot, query, orderBy, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// COLE AS SUAS CHAVES DO FIREBASE ABAIXO:
const firebaseConfig = {
  apiKey: "AIzaSyAqpiY24aerGzYAj7RvthnVJgEG7XnXEao",
  authDomain: "chattemporeal-5eda8.firebaseapp.com",
  projectId: "chattemporeal-5eda8",
  storageBucket: "chattemporeal-5eda8.firebasestorage.app",
  messagingSenderId: "253261818164",
  appId: "1:253261818164:web:3955bb6777c17c7ee21d61",
  measurementId: "G-RECRNBGJHN"
};

// Inicializa o Firebase, Auth e Firestore
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Elementos da tela
const telaLogin = document.getElementById("tela-login");
const telaChat = document.getElementById("tela-chat");
const loginForm = document.getElementById("login-form");
const loginEmail = document.getElementById("login-email");
const loginSenha = document.getElementById("login-senha");
const erroLogin = document.getElementById("erro-login");
const botaoSair = document.getElementById("botao-sair");

const chatForm = document.getElementById("chat-form");
const mensagemTexto = document.getElementById("mensagem-texto");
const chatMensagens = document.getElementById("chat-mensagens");

// 1. Processo de Login com E-mail e Senha
loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    erroLogin.classList.add("oculto");

    const email = loginEmail.value.trim();
    const senha = loginSenha.value;

    try {
        await signInWithEmailAndPassword(auth, email, senha);
        // Se der certo, o onAuthStateChanged logo abaixo vai abrir o chat automaticamente
    } catch (erro) {
        console.error("Erro no login:", erro.code);
        erroLogin.textContent = "E-mail ou senha incorretos!";
        erroLogin.classList.remove("oculto");
    }
});

// 2. Botão de Sair (Logout)
botaoSair.addEventListener("click", async () => {
    try {
        await signOut(auth);
    } catch (erro) {
        console.error("Erro ao sair:", erro);
    }
});

// 3. Monitorar se o usuário está logado ou deslogado
onAuthStateChanged(auth, (user) => {
    if (user) {
        // Usuário autenticado: mostra o chat e esconde o login
        telaLogin.classList.add("oculto");
        telaChat.classList.remove("oculto");
        mensagemTexto.focus();
    } else {
        // Usuário deslogado: mostra o login e esconde o chat
        telaLogin.classList.remove("oculto");
        telaChat.classList.add("oculto");
        loginEmail.value = "";
        loginSenha.value = "";
    }
});

// 4. Enviar mensagem para o Firestore (usando o e-mail como nome do usuário)
chatForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const texto = mensagemTexto.value.trim();
    const usuarioAtual = auth.currentUser;

    if (texto && usuarioAtual) {
        // Pega apenas a parte antes do "@" do e-mail para exibir no chat
        const nomeAbreviado = usuarioAtual.email.split('@')[0];

        try {
            await addDoc(collection(db, "mensagens"), {
                nome: nomeAbreviado,
                texto: texto,
                criadoEm: serverTimestamp()
            });
            mensagemTexto.value = "";
        } catch (erro) {
            console.error("Erro ao enviar mensagem: ", erro);
        }
    }
});

// 5. Escutar mensagens em tempo real
const q = query(collection(db, "mensagens"), orderBy("criadoEm", "asc"));

onSnapshot(q, (snapshot) => {
    chatMensagens.innerHTML = "";
    snapshot.forEach((doc) => {
        const dados = doc.data();
        const div = document.createElement("div");
        div.style.padding = "6px 10px";
        div.style.borderRadius = "6px";
        div.style.background = "#fff";
        div.style.wordBreak = "break-word";
        div.innerHTML = `<strong>${dados.nome}:</strong> ${dados.texto}`;
        chatMensagens.appendChild(div);
    });
    chatMensagens.scrollTop = chatMensagens.scrollHeight;
});
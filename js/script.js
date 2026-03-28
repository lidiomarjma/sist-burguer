const cartBtn = document.getElementById("cart-btn")
const cartModal = document.getElementById("cart-modal")
const cartItemsContainer = document.getElementById("cart-items")
const cartTotal = document.getElementById("cart-total")
const checkoutBtn = document.getElementById("checkout-btn")
const closeModalBtn = document.getElementById("close-modal-btn")
const cartCounter = document.getElementById("cart-count")
const addressInput = document.getElementById("address")
const addressWarn = document.getElementById("address-warn")

// Número do WhatsApp da hamburgueria (com DDI e DDD, sem espaços ou símbolos)
const WHATSAPP_NUMBER = "5555981038891"

let cart = []

// ─── Abrir / Fechar Modal ───────────────────────────────────────────────────

cartBtn.addEventListener("click", () => {
  cartModal.classList.remove("hidden")
  cartModal.classList.add("flex")
  updateCartModal()
})

closeModalBtn.addEventListener("click", () => {
  cartModal.classList.add("hidden")
  cartModal.classList.remove("flex")
})

// Fechar ao clicar fora do painel
cartModal.addEventListener("click", (e) => {
  if (e.target === cartModal) {
    cartModal.classList.add("hidden")
    cartModal.classList.remove("flex")
  }
})

// ─── Adicionar ao carrinho ──────────────────────────────────────────────────

document.addEventListener("click", (e) => {
  const btn = e.target.closest(".add-to-cart-btn")
  if (!btn) return

  const name = btn.dataset.name
  const price = parseFloat(btn.dataset.price)

  const existing = cart.find((item) => item.name === name)
  if (existing) {
    existing.qty++
  } else {
    cart.push({ name, price, qty: 1 })
  }

  updateCartCounter()
  animateCartBtn()
})

// ─── Atualizar contador do rodapé ──────────────────────────────────────────

function updateCartCounter() {
  const total = cart.reduce((acc, item) => acc + item.qty, 0)
  cartCounter.textContent = total
}

// ─── Animação rápida no botão do rodapé ────────────────────────────────────

function animateCartBtn() {
  cartBtn.classList.add("scale-110")
  setTimeout(() => cartBtn.classList.remove("scale-110"), 200)
}

// ─── Renderizar itens no modal ─────────────────────────────────────────────

function updateCartModal() {
  cartItemsContainer.innerHTML = ""

  if (cart.length === 0) {
    cartItemsContainer.innerHTML =
      '<p class="text-center text-gray-500 my-4">Seu carrinho está vazio.</p>'
    cartTotal.textContent = "0,00"
    return
  }

  cart.forEach((item) => {
    const div = document.createElement("div")
    div.classList.add(
      "flex", "justify-between", "items-center",
      "border-b", "py-2", "gap-2"
    )

    div.innerHTML = `
      <div class="flex-1">
        <p class="font-bold text-sm">${item.name}</p>
        <p class="text-sm text-gray-600">R$ ${item.price.toFixed(2).replace(".", ",")} x ${item.qty}</p>
      </div>

      <div class="flex items-center gap-2">
        <button class="qty-btn bg-gray-900 text-white w-6 h-6 rounded text-sm font-bold" data-action="decrease" data-name="${item.name}">−</button>
        <span class="font-bold w-4 text-center">${item.qty}</span>
        <button class="qty-btn bg-gray-900 text-white w-6 h-6 rounded text-sm font-bold" data-action="increase" data-name="${item.name}">+</button>
        <button class="remove-btn text-red-600 font-bold text-sm ml-1" data-name="${item.name}">✕</button>
      </div>

      <p class="font-bold text-sm w-20 text-right">R$ ${(item.price * item.qty).toFixed(2).replace(".", ",")}</p>
    `

    cartItemsContainer.appendChild(div)
  })

  // Total geral
  const total = cart.reduce((acc, item) => acc + item.price * item.qty, 0)
  cartTotal.textContent = total.toFixed(2).replace(".", ",")
  cartTotal.textContent = total.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });

}

// ─── Aumentar / Diminuir / Remover item ───────────────────────────────────

cartItemsContainer.addEventListener("click", (e) => {
  const qtyBtn = e.target.closest(".qty-btn")
  const removeBtn = e.target.closest(".remove-btn")

  if (qtyBtn) {
    const name = qtyBtn.dataset.name
    const action = qtyBtn.dataset.action
    const item = cart.find((i) => i.name === name)

    if (!item) return

    if (action === "increase") {
      item.qty++
    } else if (action === "decrease") {
      item.qty--
      if (item.qty <= 0) {
        cart = cart.filter((i) => i.name !== name)
      }
    }

    updateCartCounter()
    updateCartModal()
  }

  if (removeBtn) {
    const name = removeBtn.dataset.name
    cart = cart.filter((i) => i.name !== name)
    updateCartCounter()
    updateCartModal()
  }
})

// ─── Finalizar pedido (WhatsApp) ───────────────────────────────────────────

checkoutBtn.addEventListener("click", () => {
  const address = addressInput.value.trim()

  // Validação de endereço
  if (!address) {
    addressWarn.classList.remove("hidden")
    addressInput.focus()
    return
  }
  addressWarn.classList.add("hidden")

  // Carrinho vazio
  if (cart.length === 0) {
    alert("Seu carrinho está vazio!")
    return
  }

  // Montar mensagem
  let message = "🍔 *Novo Pedido - Quero Burguer* 🍔\n\n"
  message += "*Itens:*\n"

  cart.forEach((item) => {
    message += `• ${item.qty}x ${item.name} — R$ ${(item.price * item.qty).toFixed(2).replace(".", ",")}\n`
  })

  const total = cart.reduce((acc, item) => acc + item.price * item.qty, 0)
  message += `\n*Total: R$ ${total.toFixed(2).replace(".", ",")}*`
  message += `\n\n📍 *Endereço de entrega:* ${address}\n\n`

  const encodedMessage = encodeURIComponent(message)
  const whatsappURL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`

  window.open(whatsappURL, "_blank")

  // Limpar carrinho após pedido
  cart = []
  addressInput.value = ""
  updateCartCounter()
  updateCartModal()

  cartModal.classList.add("hidden")
  cartModal.classList.remove("flex")
})

// ─── Esconder aviso de endereço ao digitar ────────────────────────────────

addressInput.addEventListener("input", () => {
  if (addressInput.value.trim()) {
    addressWarn.classList.add("hidden")
  }
})

// ─── Indicador de aberto / fechado ────────────────────────────────────────

function checkOpenStatus() {
  const now = new Date()
  const day = now.getDay()   // 0 = Dom, 1 = Seg … 6 = Sáb
  const hour = now.getHours()
  const minute = now.getMinutes()
  const timeNow = hour * 60 + minute

  // Seg-Dom: 18:00 – 00:00
  const opens = 18 * 60       // 1080
  const closes = 24 * 60      // 1440 (meia-noite)

  const isOpen = timeNow >= opens && timeNow < closes

  const badge = document.getElementById("data-span")
  if (!badge) return

  if (isOpen) {
    badge.classList.remove("bg-red-600")
    badge.classList.add("bg-green-700")
    badge.querySelector("span").textContent = "✅ Aberto agora — Seg a Dom: 18:00 às 00:00"
  } else {
    badge.classList.remove("bg-green-700")
    badge.classList.add("bg-red-600")
    badge.querySelector("span").textContent = "❌ Fechado agora — Seg a Dom: 18:00 às 00:00"
  }
}

checkOpenStatus()


// ===========================================
// CONFIGURACIÓN GLOBAL Y ESTRUCTURA DE DATOS
// ===========================================

// Array que almacenará los productos del carrito (usando Local Storage para persistencia)
let carrito = JSON.parse(localStorage.getItem('petsLoveCarrito')) || [];

// Lista de productos disponibles (Simulación de la base de datos)
const productosDisponibles = [
    { id: 1, name: 'Comida Premium Gold', price: 65.00, image: 'comida.jpg' },
    { id: 2, name: 'Cama Ortopédica Grande', price: 40.00, image: 'cama.jpg' },
    { id: 101, name: 'Correa Retráctil Pro', price: 19.99, image: 'correa.jpg' },
    { id: 102, name: 'Rascador Gato 3 Niveles', price: 85.00, image: 'rascador.jpg' },
    { id: 103, name: 'Juguete Pelota Látex', price: 9.50, image: 'pelota.jpg' },
    { id: 104, name: 'Champú Hipoalergénico', price: 15.00, image: 'shampoo.jpg' },
    // Agrega aquí todos los productos necesarios
];

// ===========================================
// INICIALIZACIÓN Y LISTENERS PRINCIPALES
// ===========================================

document.addEventListener('DOMContentLoaded', () => {
    // Configura la funcionalidad para añadir productos en todas las páginas.
    setupProductButtons();
    
    // Si estamos en la página del carrito, renderiza la lista y resumen.
    if (document.querySelector('.cart-page')) {
        renderCarrito();
        document.getElementById('finalizar-compra-btn')?.addEventListener('click', finalizarCompra);
    }

    // Si estamos en la página de contacto, configura el formulario.
    if (document.querySelector('.contact-page')) {
        setupContactForm();
    }
});

// ===========================================
// FUNCIONALIDAD DEL CARRITO DE COMPRAS
// ===========================================

function setupProductButtons() {
    const botonesAgregar = document.querySelectorAll('.add-to-cart-btn');
    botonesAgregar.forEach(button => {
        button.addEventListener('click', (e) => {
            const card = e.target.closest('.product-card');
            if (card) {
                // Extrae datos del HTML
                const name = card.querySelector('h4').textContent;
                const priceText = card.querySelector('.price').textContent;
                const price = parseFloat(priceText.replace('$', '').replace(',', '.'));

                // Busca el ID en la lista de disponibles (para evitar IDs aleatorios)
                const productoId = productosDisponibles.find(p => p.name === name)?.id || 0;
                
                if (productoId !== 0) {
                     agregarProducto(productoId, name, price);
                } else {
                     alert(`Error: Producto "${name}" no encontrado en la base de datos.`);
                }
            }
        });
    });
}

function agregarProducto(id, name, price) {
    const productoExistente = carrito.find(item => item.id === id);

    if (productoExistente) {
        productoExistente.quantity++;
    } else {
        carrito.push({ id, name, price, quantity: 1 });
    }

    guardarCarritoEnLocalStorage();
    alert(`"${name}" agregado al carrito. Cantidad: ${carrito.find(item => item.id === id).quantity}`);
    
    // Si la función se ejecuta en la página del carrito, actualiza la vista
    if (document.querySelector('.cart-page')) {
        renderCarrito();
    }
}

function guardarCarritoEnLocalStorage() {
    localStorage.setItem('petsLoveCarrito', JSON.stringify(carrito));
}

function renderCarrito() {
    const listadoCarrito = document.getElementById('cart-items-list');
    const subtotalDisplay = document.getElementById('subtotal');
    const totalDisplay = document.getElementById('total');

    if (!listadoCarrito || !subtotalDisplay || !totalDisplay) return;

    listadoCarrito.innerHTML = '';
    
    let subtotal = 0;
    const impuestoTasa = 0.15; // 15% de impuesto simulado

    if (carrito.length === 0) {
        listadoCarrito.innerHTML = '<p class="empty-cart-message">El carrito está vacío. ¡Añade productos desde el catálogo!</p>';
    } else {
        carrito.forEach(item => {
            const itemTotal = item.price * item.quantity;
            subtotal += itemTotal;

            const itemDiv = document.createElement('div');
            itemDiv.classList.add('cart-item');
            itemDiv.innerHTML = `
                <span>${item.name}</span>
                <span>Cant.: ${item.quantity}</span>
                <span>Precio unitario: $${item.price.toFixed(2)}</span>
                <span class="item-total">Subtotal: $${itemTotal.toFixed(2)}</span>
                <button class="remove-item-btn" data-id="${item.id}" title="Eliminar una unidad">X</button>
            `;
            listadoCarrito.appendChild(itemDiv);
        });
    }

    const totalImpuesto = subtotal * impuestoTasa;
    const totalPagar = subtotal + totalImpuesto;

    subtotalDisplay.textContent = subtotal.toFixed(2);
    document.getElementById('tax-amount').textContent = totalImpuesto.toFixed(2);
    totalDisplay.textContent = totalPagar.toFixed(2);

    // Configura los botones de remover
    document.querySelectorAll('.remove-item-btn').forEach(button => {
        button.addEventListener('click', removeItem);
    });
}

function removeItem(e) {
    const id = parseInt(e.target.dataset.id);
    const itemIndex = carrito.findIndex(item => item.id === id);

    if (itemIndex !== -1) {
        // Reduce la cantidad o elimina si solo queda 1
        if (carrito[itemIndex].quantity > 1) {
             carrito[itemIndex].quantity--;
             alert(`${carrito[itemIndex].name} - Cantidad reducida a ${carrito[itemIndex].quantity}`);
        } else {
             const name = carrito[itemIndex].name;
             carrito.splice(itemIndex, 1);
             alert(`${name} eliminado del carrito.`);
        }
    }
    
    guardarCarritoEnLocalStorage();
    renderCarrito();
}

function finalizarCompra() {
    if (carrito.length === 0) {
        alert("El carrito está vacío. No se puede finalizar la compra.");
        return;
    }

    const total = parseFloat(document.getElementById('total').textContent);
    alert(`¡Gracias por tu compra! Tu pedido por un total de $${total.toFixed(2)} ha sido procesado. Te enviaremos un email de confirmación.`);
    
    // Vaciar carrito
    carrito = [];
    guardarCarritoEnLocalStorage();
    renderCarrito();
}

// ===========================================
// FUNCIONALIDAD DEL FORMULARIO DE CONTACTO
// ===========================================

function setupContactForm() {
    const form = document.getElementById('contact-form');
    if (form) {
        form.addEventListener('submit', handleContactSubmit);
    }
}

function handleContactSubmit(e) {
    e.preventDefault(); 
    
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const message = document.getElementById('message').value;

    if (!name || !email || !message) {
        alert('Por favor, completa todos los campos del formulario.');
        return;
    }

    // Simulación de envío a un servicio de backend
    console.log(`[Envío Simulado] Nombre: ${name}, Email: ${email}`);

    // Muestra el mensaje de éxito
    alert(`¡Mensaje enviado por ${name}! Un agente de Pets Love te responderá pronto.`);

    // Limpia el formulario
    e.target.reset();
}
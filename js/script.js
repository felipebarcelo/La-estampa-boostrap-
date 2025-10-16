// Cargar productos desde el archivo JSON
document.addEventListener('DOMContentLoaded', function() {
    cargarProductos();
});

function cargarProductos() {
    fetch('productos.json')
        .then(response => response.json())
        .then(data => {
            mostrarProductos(data.productos);
        })
        .catch(error => {
            console.error('Error al cargar los productos:', error);
            document.getElementById('productos-grid').innerHTML = `
                <div class="col-12 text-center">
                    <div class="alert alert-warning">
                        <i class="fas fa-exclamation-triangle me-2"></i>
                        Error al cargar los productos. Por favor, intentá más tarde.
                    </div>
                </div>
            `;
        });
}

function mostrarProductos(productos) {
    const productosGrid = document.getElementById('productos-grid');
    
    if (productos.length === 0) {
        productosGrid.innerHTML = `
            <div class="col-12 text-center">
                <div class="alert alert-info">
                    <i class="fas fa-info-circle me-2"></i>
                    No hay productos disponibles en este momento.
                </div>
            </div>
        `;
        return;
    }
    
    let html = '';
    
    productos.forEach(producto => {
        html += `
            <div class="col-lg-4 col-md-6 mb-4">
                <div class="card h-100 shadow-sm border-0 producto-card">
                    <img src="${producto.imagen}" class="card-img-top" alt="${producto.nombre}" style="height: 250px; object-fit: cover;">
                    <div class="card-body d-flex flex-column">
                        <h5 class="card-title">${producto.nombre}</h5>
                        <p class="card-text text-muted flex-grow-1">${producto.descripcion}</p>
                        <div class="d-flex justify-content-between align-items-center">
                            <span class="h5 text-danger mb-0">$${producto.precio}</span>
                            <a href="#contacto" class="btn btn-outline-danger btn-sm">
                                <i class="fas fa-shopping-cart me-1"></i>
                                Consultar
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });
    
    productosGrid.innerHTML = html;
}

// Variable global para el producto actual
let productoActual = null;

// Función para mostrar productos en el grid
function mostrarProductos(productos) {
    const productosGrid = document.getElementById('productos-grid');
    
    if (productos.length === 0) {
        productosGrid.innerHTML = `
            <div class="col-12 text-center">
                <div class="alert alert-info">
                    <i class="fas fa-info-circle me-2"></i>
                    No hay productos disponibles en este momento.
                </div>
            </div>
        `;
        return;
    }
    
    let html = '';
    
    productos.forEach(producto => {
        const mensajeWhatsApp = `¡Hola! Me interesa el producto: ${producto.nombre} - $${producto.precio}. Podrían darme más información?`;
        const urlWhatsApp = `https://wa.me/5491112345678?text=${encodeURIComponent(mensajeWhatsApp)}`;
        
        // Badge para productos destacados
        const badgeDestacado = producto.destacado ? 
            '<span class="badge bg-danger position-absolute top-0 start-0 m-2">Destacado</span>' : '';
        
        html += `
            <div class="col-lg-4 col-md-6 mb-4">
                <div class="card h-100 shadow-sm border-0 producto-card position-relative">
                    ${badgeDestacado}
                    <div class="position-relative overflow-hidden">
                        <img 
                            src="${producto.imagen}" 
                            class="card-img-top producto-img" 
                            alt="${producto.nombre}"
                            loading="lazy"
                            style="cursor: pointer;"
                            onclick="abrirModalProducto(${producto.id})"
                            onerror="this.onerror=null; this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjBmMGYwIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPsKpIExhIEVzdGFtcGE8L3RleHQ+PC9zdmc+'"
                        >
                        <div class="position-absolute top-0 end-0 m-2">
                            <button class="btn btn-light btn-sm rounded-circle" onclick="abrirModalProducto(${producto.id})">
                                <i class="fas fa-expand"></i>
                            </button>
                        </div>
                    </div>
                    <div class="card-body d-flex flex-column">
                        <h5 class="card-title" style="cursor: pointer;" onclick="abrirModalProducto(${producto.id})">${producto.nombre}</h5>
                        <p class="card-text text-muted flex-grow-1">${producto.descripcion}</p>
                        <div class="d-flex justify-content-between align-items-center mt-auto">
                            <span class="h5 text-danger mb-0">$${producto.precio}</span>
                            <div>
                                <button class="btn btn-outline-danger btn-sm me-2" onclick="abrirModalProducto(${producto.id})">
                                    <i class="fas fa-eye me-1"></i>Ver más
                                </button>
                                <a href="${urlWhatsApp}" target="_blank" class="btn btn-success btn-sm">
                                    <i class="fab fa-whatsapp me-1"></i>Consultar
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });
    
    productosGrid.innerHTML = html;
}

// Función para abrir el modal con los detalles del producto
function abrirModalProducto(productoId) {
    fetch('productos.json')
        .then(response => response.json())
        .then(data => {
            const producto = data.productos.find(p => p.id === productoId);
            if (producto) {
                productoActual = producto;
                mostrarDetallesProducto(producto);
                
                // Mostrar el modal
                const modal = new bootstrap.Modal(document.getElementById('productoModal'));
                modal.show();
            }
        })
        .catch(error => {
            console.error('Error al cargar detalles del producto:', error);
        });
}

// Función para mostrar los detalles en el modal
function mostrarDetallesProducto(producto) {
    // Información básica
    document.getElementById('modal-nombre').textContent = producto.nombre;
    document.getElementById('modal-descripcion').textContent = producto.descripcion;
    document.getElementById('modal-descripcion-larga').textContent = producto.descripcion_larga || producto.descripcion;
    document.getElementById('modal-precio').textContent = `$${producto.precio}`;
    document.getElementById('modal-categoria').textContent = producto.categoria || 'General';
    
    // Imagen principal
    const imagenPrincipal = document.getElementById('modal-imagen-principal');
    imagenPrincipal.src = producto.imagen;
    imagenPrincipal.alt = producto.nombre;
    imagenPrincipal.onclick = () => ampliarImagen(producto.imagen);
    
    // Galería de miniaturas
    const galeriaMiniaturas = document.getElementById('galeria-miniaturas');
    galeriaMiniaturas.innerHTML = '';
    
    // Array con todas las imágenes (principal + extras)
    const todasLasImagenes = [producto.imagen, ...(producto.imagenes_extra || [])];
    
    todasLasImagenes.forEach((imagen, index) => {
        if (imagen && imagen !== 'images/productos/') { // Validar que la imagen no esté vacía
            const miniatura = document.createElement('img');
            miniatura.src = imagen;
            miniatura.alt = `${producto.nombre} - Vista ${index + 1}`;
            miniatura.className = 'miniatura img-thumbnail me-2 mb-2';
            miniatura.style.width = '80px';
            miniatura.style.height = '80px';
            miniatura.style.objectFit = 'cover';
            miniatura.style.cursor = 'pointer';
            miniatura.onclick = () => {
                imagenPrincipal.src = imagen;
                imagenPrincipal.alt = miniatura.alt;
            };
            miniatura.onerror = () => {
                miniatura.style.display = 'none'; // Ocultar miniaturas que no cargan
            };
            
            galeriaMiniaturas.appendChild(miniatura);
        }
    });
}

// Función para ampliar imagen
function ampliarImagen(src) {
    document.getElementById('imagen-ampliada').src = src;
    const modal = new bootstrap.Modal(document.getElementById('imagenModal'));
    modal.show();
}

// Función para consultar por WhatsApp desde el modal
function consultarPorWhatsApp() {
    if (productoActual) {
        const mensaje = `¡Hola! Me interesa el siguiente producto:

📦 *Producto:* ${productoActual.nombre}
💵 *Precio:* $${productoActual.precio}
📝 *Descripción:* ${productoActual.descripcion_larga || productoActual.descripcion}

¿Podrían darme más información sobre disponibilidad y opciones de compra? ¡Gracias!`;

        const urlWhatsApp = `https://wa.me/5491112345678?text=${encodeURIComponent(mensaje)}`;
        window.open(urlWhatsApp, '_blank');
    }
}
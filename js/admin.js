// js/admin.js - VERSIÓN ACTUALIZADA CON GALERÍA DE IMÁGENES
document.addEventListener('DOMContentLoaded', function() {
    console.log('Admin premium cargado');
    cargarEstadisticas();
    cargarProductosExistentes();
    inicializarFormularioAvanzado();
});

// Cargar estadísticas del dashboard
function cargarEstadisticas() {
    fetch('productos.json')
        .then(response => response.json())
        .then(data => {
            const productos = data.productos || [];
            
            // Actualizar estadísticas
            document.getElementById('total-productos').textContent = productos.length;
            document.getElementById('contador-productos').textContent = `${productos.length} productos`;
            
            // Calcular precio promedio
            if (productos.length > 0) {
                const promedio = productos.reduce((sum, prod) => sum + prod.precio, 0) / productos.length;
                document.getElementById('precio-promedio').textContent = `$${Math.round(promedio)}`;
            }
            
            // Contar productos destacados
            const destacados = productos.filter(p => p.destacado).length;
            document.getElementById('productos-destacados').textContent = destacados;
            
            // Última actualización
            document.getElementById('ultima-actualizacion').textContent = new Date().toLocaleDateString();
            
        })
        .catch(error => {
            console.error('Error cargando estadísticas:', error);
        });
}

// Cargar productos existentes
function cargarProductosExistentes() {
    fetch('productos.json')
        .then(response => response.json())
        .then(data => {
            mostrarProductosExistentes(data.productos);
        })
        .catch(error => {
            console.error('Error:', error);
            document.getElementById('lista-productos').innerHTML = `
                <div class="alert alert-warning">
                    <i class="fas fa-exclamation-triangle me-2"></i>
                    Error al cargar los productos. Verificá que el archivo productos.json existe.
                </div>
            `;
        });
}

function mostrarProductosExistentes(productos) {
    const lista = document.getElementById('lista-productos');
    
    if (!productos || productos.length === 0) {
        lista.innerHTML = `
            <div class="text-center py-4">
                <i class="fas fa-inbox fa-3x text-muted mb-3"></i>
                <h5 class="text-muted">No hay productos cargados</h5>
                <p class="text-muted">Empezá agregando tu primer producto</p>
                <button class="btn btn-primary" onclick="showTab('productos-tab')">
                    <i class="fas fa-plus me-2"></i>Agregar Primer Producto
                </button>
            </div>
        `;
        return;
    }
    
    let html = '<div class="row g-3">';
    
    productos.forEach(producto => {
        // Verificar si tiene imágenes extra
        const tieneImagenesExtra = producto.imagenes_extra && producto.imagenes_extra.length > 0;
        const badgeImagenes = tieneImagenesExtra ? 
            `<span class="badge bg-info ms-1">+${producto.imagenes_extra.length} img</span>` : '';
        
        // Badge de destacado
        const badgeDestacado = producto.destacado ? 
            `<span class="badge bg-warning ms-1">Destacado</span>` : '';
        
        html += `
            <div class="col-lg-6">
                <div class="card product-item h-100">
                    <div class="row g-0 h-100">
                        <div class="col-4">
                            ${producto.imagen ? 
                                `<img src="${producto.imagen}" alt="${producto.nombre}" class="h-100 w-100" style="object-fit: cover; border-radius: 8px 0 0 8px;">` :
                                `<div class="h-100 d-flex align-items-center justify-content-center bg-light" style="border-radius: 8px 0 0 8px;">
                                    <i class="fas fa-cube fa-2x text-muted"></i>
                                </div>`
                            }
                        </div>
                        <div class="col-8">
                            <div class="card-body d-flex flex-column h-100">
                                <div class="d-flex justify-content-between align-items-start mb-2">
                                    <h6 class="card-title fw-bold mb-0">${producto.nombre}</h6>
                                    <small class="text-muted">ID: ${producto.id}</small>
                                </div>
                                <p class="card-text small text-muted flex-grow-1">${producto.descripcion}</p>
                                <div class="mt-auto">
                                    <div class="d-flex justify-content-between align-items-center mb-2">
                                        <span class="h5 text-primary fw-bold mb-0">$${producto.precio}</span>
                                        <div>
                                            ${badgeDestacado}
                                            ${badgeImagenes}
                                        </div>
                                    </div>
                                    <div class="d-flex justify-content-between align-items-center">
                                        <small class="text-muted">
                                            <i class="fas fa-tag me-1"></i>
                                            ${producto.categoria || 'General'}
                                        </small>
                                        <button class="btn btn-sm btn-outline-primary" onclick="editarProducto(${producto.id})">
                                            <i class="fas fa-edit me-1"></i>Editar
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    lista.innerHTML = html;
}

// Inicializar formulario avanzado
function inicializarFormularioAvanzado() {
    // Mostrar/ocultar campos avanzados
    const toggleAvanzado = document.getElementById('toggle-avanzado');
    const camposAvanzados = document.getElementById('campos-avanzados');
    
    if (toggleAvanzado) {
        toggleAvanzado.addEventListener('click', function() {
            const icon = this.querySelector('i');
            if (camposAvanzados.style.display === 'none') {
                camposAvanzados.style.display = 'block';
                icon.className = 'fas fa-chevron-up me-2';
                this.textContent = 'Ocultar campos avanzados';
            } else {
                camposAvanzados.style.display = 'none';
                icon.className = 'fas fa-chevron-down me-2';
                this.textContent = 'Mostrar campos avanzados';
            }
        });
    }
    
    // Actualizar vista previa en tiempo real
    actualizarVistaPrevia();
}

// Manejar el envío del formulario
document.getElementById('form-producto').addEventListener('submit', function(e) {
    e.preventDefault();
    generarJSONCompleto();
});

// Función principal para generar JSON
function generarJSONCompleto() {
    // Obtener valores del formulario básico
    const nombre = document.getElementById('nombre').value;
    const descripcion = document.getElementById('descripcion').value;
    const precio = document.getElementById('precio').value;
    const imagen = document.getElementById('imagen').value;

    // Validaciones básicas
    if (!nombre || !descripcion || !precio || !imagen) {
        mostrarAlerta('Por favor, completá todos los campos obligatorios', 'warning');
        return;
    }

    // Obtener valores de campos avanzados
    const descripcionLarga = document.getElementById('descripcion_larga').value || descripcion;
    const imagenesExtraInput = document.getElementById('imagenes_extra').value;
    const categoria = document.getElementById('categoria').value || 'General';
    const destacado = document.getElementById('destacado').checked;

    // Procesar imágenes extra (separadas por comas)
    const imagenesExtra = imagenesExtraInput 
        ? imagenesExtraInput.split(',').map(img => img.trim()).filter(img => img !== '')
        : [];

    // Cargar productos existentes y agregar el nuevo
    fetch('productos.json')
        .then(response => response.json())
        .then(data => {
            const productosExistentes = data.productos || [];
            
            // Crear nuevo producto con todos los campos
            const nuevoID = productosExistentes.length > 0 ? 
                Math.max(...productosExistentes.map(p => p.id)) + 1 : 1;
            
            const nuevoProducto = {
                id: nuevoID,
                nombre: nombre,
                descripcion: descripcion,
                descripcion_larga: descripcionLarga,
                precio: parseInt(precio),
                imagen: 'images/productos/' + imagen,
                imagenes_extra: imagenesExtra.map(img => 'images/productos/' + img),
                categoria: categoria,
                destacado: destacado,
                disponible: true,
                fecha: new Date().toISOString().split('T')[0]
            };
            
            // Agregar a la lista
            productosExistentes.push(nuevoProducto);
            
            // Crear objeto final
            const dataFinal = { productos: productosExistentes };
            
            // Mostrar resultado
            mostrarResultadoJSON(dataFinal, nuevoProducto);
            
        })
        .catch(error => {
            console.error('Error:', error);
            // Si hay error, crear JSON con solo el nuevo producto
            const dataFinal = {
                productos: [{
                    id: 1,
                    nombre: nombre,
                    descripcion: descripcion,
                    descripcion_larga: descripcionLarga,
                    precio: parseInt(precio),
                    imagen: 'images/productos/' + imagen,
                    imagenes_extra: imagenesExtra.map(img => 'images/productos/' + img),
                    categoria: categoria,
                    destacado: destacado,
                    disponible: true,
                    fecha: new Date().toISOString().split('T')[0]
                }]
            };
            mostrarResultadoJSON(dataFinal, dataFinal.productos[0]);
        });
}

// Mostrar el JSON resultante
function mostrarResultadoJSON(data, nuevoProducto) {
    const jsonString = JSON.stringify(data, null, 2);
    
    // Mostrar alerta de éxito
    const successAlert = document.getElementById('success-alert');
    if (successAlert) {
        successAlert.style.display = 'block';
    }
    
    // Mostrar JSON
    document.getElementById('json-output').value = jsonString;
    document.getElementById('json-result').style.display = 'block';
    
    // Scroll al resultado
    document.getElementById('json-result').scrollIntoView({ 
        behavior: 'smooth' 
    });
    
    // Actualizar estadísticas
    cargarEstadisticas();
    
    // Mostrar resumen del producto creado
    mostrarResumenProducto(nuevoProducto);
}

// Mostrar resumen del producto creado
function mostrarResumenProducto(producto) {
    const resumenHTML = `
        <div class="alert alert-info mt-3">
            <h6><i class="fas fa-check-circle me-2"></i>Producto creado exitosamente:</h6>
            <div class="row mt-2">
                <div class="col-md-6">
                    <strong>Nombre:</strong> ${producto.nombre}<br>
                    <strong>Precio:</strong> $${producto.precio}<br>
                    <strong>Categoría:</strong> ${producto.categoria}
                </div>
                <div class="col-md-6">
                    <strong>Imágenes:</strong> ${1 + producto.imagenes_extra.length} total<br>
                    <strong>Destacado:</strong> ${producto.destacado ? 'Sí' : 'No'}<br>
                    <strong>ID:</strong> ${producto.id}
                </div>
            </div>
        </div>
    `;
    
    const resumenContainer = document.getElementById('resumen-producto');
    if (resumenContainer) {
        resumenContainer.innerHTML = resumenHTML;
    }
}

// Función para copiar JSON
function copiarJSON() {
    const textarea = document.getElementById('json-output');
    textarea.select();
    textarea.setSelectionRange(0, 99999);
    
    try {
        navigator.clipboard.writeText(textarea.value).then(() => {
            mostrarAlerta('✅ JSON copiado al portapapeles', 'success');
        });
    } catch (err) {
        document.execCommand('copy');
        mostrarAlerta('✅ JSON copiado al portapapeles', 'success');
    }
}

// Función para mostrar alertas
function mostrarAlerta(mensaje, tipo) {
    // Crear alerta Bootstrap
    const alerta = document.createElement('div');
    alerta.className = `alert alert-${tipo} alert-dismissible fade show`;
    alerta.innerHTML = `
        ${mensaje}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    // Agregar al contenedor de alertas o al body
    const container = document.querySelector('.tab-content') || document.body;
    container.insertBefore(alerta, container.firstChild);
    
    // Auto-eliminar después de 5 segundos
    setTimeout(() => {
        if (alerta.parentNode) {
            alerta.remove();
        }
    }, 5000);
}

// Función para editar producto (placeholder)
function editarProducto(id) {
    mostrarAlerta(`Función de edición para producto ID: ${id} - Próximamente`, 'info');
    // Aquí podés implementar la edición de productos existentes
}

// Función para resetear el formulario
function resetForm() {
    document.getElementById('form-producto').reset();
    document.getElementById('json-result').style.display = 'none';
    document.getElementById('success-alert').style.display = 'none';
    
    const resumenContainer = document.getElementById('resumen-producto');
    if (resumenContainer) {
        resumenContainer.innerHTML = '';
    }
    
    actualizarVistaPrevia();
}

// Actualizar vista previa en tiempo real
function actualizarVistaPrevia() {
    const inputs = ['nombre', 'descripcion', 'precio', 'imagen', 'descripcion_larga', 'categoria'];
    
    inputs.forEach(inputId => {
        const input = document.getElementById(inputId);
        if (input) {
            input.addEventListener('input', updatePreview);
        }
    });
    
    // Checkbox de destacado
    const destacado = document.getElementById('destacado');
    if (destacado) {
        destacado.addEventListener('change', updatePreview);
    }
    
    updatePreview();
    
    function updatePreview() {
        const nombre = document.getElementById('nombre')?.value || 'Nombre del Producto';
        const descripcion = document.getElementById('descripcion')?.value || 'Descripción corta del producto...';
        const descripcionLarga = document.getElementById('descripcion_larga')?.value || descripcion;
        const precio = document.getElementById('precio')?.value || '0';
        const imagen = document.getElementById('imagen')?.value;
        const categoria = document.getElementById('categoria')?.value || 'General';
        const destacado = document.getElementById('destacado')?.checked || false;
        
        // Actualizar vista previa básica
        if (document.getElementById('preview-nombre')) {
            document.getElementById('preview-nombre').textContent = nombre;
            document.getElementById('preview-descripcion').textContent = descripcion;
            document.getElementById('preview-precio').textContent = `$${precio}`;
        }
        
        // Actualizar vista previa avanzada si existe
        const previewAvanzada = document.getElementById('preview-avanzada');
        if (previewAvanzada) {
            previewAvanzada.innerHTML = `
                <div class="card mt-3">
                    <div class="card-header">
                        <i class="fas fa-info-circle me-2"></i>Vista Previa Avanzada
                    </div>
                    <div class="card-body">
                        <div class="row">
                            <div class="col-md-6">
                                <strong>Descripción Larga:</strong>
                                <p class="text-muted small">${descripcionLarga}</p>
                            </div>
                            <div class="col-md-6">
                                <strong>Categoría:</strong> ${categoria}<br>
                                <strong>Destacado:</strong> ${destacado ? 'Sí ✅' : 'No ❌'}<br>
                                <strong>Imagen principal:</strong> ${imagen || 'No especificada'}
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }
    }
}

// Función para agregar campo de imagen extra
function agregarImagenExtra() {
    const container = document.getElementById('imagenes-extra-container');
    const nuevoCampo = document.createElement('div');
    nuevoCampo.className = 'input-group mb-2';
    nuevoCampo.innerHTML = `
        <input type="text" class="form-control" placeholder="nombre-imagen-extra.jpg">
        <button type="button" class="btn btn-outline-danger" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;
    container.appendChild(nuevoCampo);
}

// Función para obtener todas las imágenes extra
function obtenerImagenesExtra() {
    const inputs = document.querySelectorAll('#imagenes-extra-container input');
    return Array.from(inputs).map(input => input.value).filter(val => val !== '');
}
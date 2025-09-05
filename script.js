document.addEventListener('DOMContentLoaded', function() {
    // Elementos del DOM
    const chismeForm = document.getElementById('chismeForm');
    const nombreInput = document.getElementById('nombre');
    const chismeInput = document.getElementById('chisme');
    const imagenInput = document.getElementById('imagen');
    const chismesList = document.getElementById('chismesList');
    const usernameDisplay = document.getElementById('username-display');
    const nameModal = document.getElementById('nameModal');
    const modalNombreInput = document.getElementById('modalNombre');
    const confirmNameBtn = document.getElementById('confirmName');
    const themeCheckbox = document.getElementById('checkbox');
    const themeLabels = document.querySelectorAll('.theme-label');
    
    // Variable para almacenar el nombre del usuario
    let userName = localStorage.getItem('chismeUserName') || '';
    
    // Variable para el intervalo de actualización
    let updateInterval;
    
    // Inicializar la página
    initApp();
    
    function initApp() {
        // Cargar tema guardado
        const savedTheme = localStorage.getItem('chismeTheme') || 'light';
        document.documentElement.setAttribute('data-theme', savedTheme);
        
        // Configurar el checkbox según el tema guardado
        if (savedTheme === 'dark') {
            themeCheckbox.checked = true;
            updateThemeLabels('dark');
        } else {
            themeCheckbox.checked = false;
            updateThemeLabels('light');
        }
        
        // Configurar evento para el switch de cambio de tema
        themeCheckbox.addEventListener('change', toggleTheme);
        
        // Mostrar el nombre de usuario si existe
        if (userName) {
            usernameDisplay.textContent = userName;
            nombreInput.value = userName;
        } else {
            // Si no hay nombre, mostrar el modal
            showNameModal();
        }
        
        // Cargar chismes existentes
        loadChismes();
        
        // Iniciar la actualización automática
        startAutoUpdate();
        
        // Event listeners
        chismeForm.addEventListener('submit', handleChismeSubmit);
        confirmNameBtn.addEventListener('click', handleNameConfirm);
    }
    
    // Función para iniciar la actualización automática
    function startAutoUpdate() {
        // Verificar cada 3 segundos si hay nuevos chismes
        updateInterval = setInterval(() => {
            checkForNewChismes();
        }, 3000);
    }
    
    // Variable para almacenar el último ID de chisme visto
    let lastChismeId = getLatestChismeId();
    
    // Función para obtener el ID del chisme más reciente
    function getLatestChismeId() {
        const chismes = JSON.parse(localStorage.getItem('chismes')) || [];
        return chismes.length > 0 ? chismes[0].id : 0;
    }
    
    // Función para verificar si hay nuevos chismes
    function checkForNewChismes() {
        const currentLatestId = getLatestChismeId();
        
        // Si hay un nuevo chisme, actualizar la lista
        if (currentLatestId > lastChismeId) {
            loadChismes();
            lastChismeId = currentLatestId;
            
            // Mostrar notificación de nuevo chisme
            showNewChismeNotification();
        }
    }
    
    // Función para mostrar notificación de nuevo chisme
    function showNewChismeNotification() {
        // Crear elemento de notificación
        const notification = document.createElement('div');
        notification.className = 'new-chisme-notification';
        notification.innerHTML = `
            <span>¡Nuevo chisme disponible!</span>
            <button onclick="this.parentElement.remove()">X</button>
        `;
        
        // Estilos para la notificación
        notification.style.position = 'fixed';
        notification.style.top = '20px';
        notification.style.right = '20px';
        notification.style.backgroundColor = 'var(--primary-color)';
        notification.style.color = 'white';
        notification.style.padding = '10px 15px';
        notification.style.borderRadius = '5px';
        notification.style.zIndex = '1000';
        notification.style.display = 'flex';
        notification.style.alignItems = 'center';
        notification.style.gap = '10px';
        notification.style.boxShadow = '0 3px 10px rgba(0,0,0,0.2)';
        
        notification.querySelector('button').style.background = 'transparent';
        notification.querySelector('button').style.border = 'none';
        notification.querySelector('button').style.color = 'white';
        notification.querySelector('button').style.cursor = 'pointer';
        
        // Agregar al documento
        document.body.appendChild(notification);
        
        // Eliminar automáticamente después de 5 segundos
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    }
    
    function updateThemeLabels(theme) {
        if (theme === 'dark') {
            themeLabels[0].style.opacity = '0.6';
            themeLabels[1].style.opacity = '1';
        } else {
            themeLabels[0].style.opacity = '1';
            themeLabels[1].style.opacity = '0.6';
        }
    }
    
    function toggleTheme() {
        const newTheme = themeCheckbox.checked ? 'dark' : 'light';
        
        // Aplicar nuevo tema
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('chismeTheme', newTheme);
        
        // Actualizar etiquetas
        updateThemeLabels(newTheme);
    }
    
    function showNameModal() {
        nameModal.style.display = 'flex';
    }
    
    function hideNameModal() {
        nameModal.style.display = 'none';
    }
    
    function handleNameConfirm() {
        const name = modalNombreInput.value.trim();
        
        if (!name) {
            alert('Por favor ingresa tu nombre');
            return;
        }
        
        if (name.toLowerCase() === 'anonimo' || name.toLowerCase() === 'anonymous' || 
            name.toLowerCase() === 'anonimos' || name.toLowerCase() === 'desconocido') {
            alert('No se permiten nombres anónimos. Por favor ingresa tu nombre real.');
            return;
        }
        
        userName = name;
        localStorage.setItem('chismeUserName', userName);
        usernameDisplay.textContent = userName;
        nombreInput.value = userName;
        hideNameModal();
    }
    
    function handleChismeSubmit(e) {
        e.preventDefault();
        
        const nombre = nombreInput.value.trim();
        const chisme = chismeInput.value.trim();
        const imagen = imagenInput.files[0];
        
        // Validaciones
        if (!nombre) {
            alert('Por favor ingresa tu nombre');
            return;
        }
        
        if (!chisme) {
            alert('Por favor escribe tu chisme');
            return;
        }
        
        if (nombre.toLowerCase() === 'anonimo' || nombre.toLowerCase() === 'anonymous' || 
            name.toLowerCase() === 'anonimos' || name.toLowerCase() === 'desconocido') {
            alert('No se permiten nombres anónimos. Por favor ingresa tu nombre real.');
            return;
        }
        
        // Crear objeto chisme
        const nuevoChisme = {
            id: Date.now(),
            nombre: nombre,
            chisme: chisme,
            fecha: new Date().toISOString(),
            imagen: null
        };
        
        // Procesar imagen si existe
        if (imagen) {
            const reader = new FileReader();
            reader.onload = function(e) {
                nuevoChisme.imagen = e.target.result;
                guardarChisme(nuevoChisme);
            };
            reader.readAsDataURL(imagen);
        } else {
            guardarChisme(nuevoChisme);
        }
    }
    
    function guardarChisme(chisme) {
        // Obtener chismes existentes
        let chismes = JSON.parse(localStorage.getItem('chismes')) || [];
        
        // Agregar nuevo chisme
        chismes.unshift(chisme);
        
        // Guardar en localStorage
        localStorage.setItem('chismes', JSON.stringify(chismes));
        
        // Actualizar el último ID
        lastChismeId = chisme.id;
        
        // Limpiar formulario
        chismeInput.value = '';
        imagenInput.value = '';
        
        // Recargar chismes
        loadChismes();
        
        alert('¡Chisme publicado con éxito!');
    }
    
    function loadChismes() {
        // Obtener chismes del localStorage
        const chismes = JSON.parse(localStorage.getItem('chismes')) || [];
        
        // Limpiar lista
        chismesList.innerHTML = '';
        
        if (chismes.length === 0) {
            chismesList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-comment-slash"></i>
                    <p>No hay chismes todavía. ¡Sé el primero en compartir!</p>
                </div>
            `;
            return;
        }
        
        // Generar HTML para cada chisme
        chismes.forEach(chisme => {
            const chismeElement = document.createElement('div');
            chismeElement.className = 'chisme-card';
            
            // Formatear fecha
            const fecha = new Date(chisme.fecha);
            const fechaFormateada = fecha.toLocaleDateString('es-ES', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
            
            let imagenHTML = '';
            if (chisme.imagen) {
                imagenHTML = `<img src="${chisme.imagen}" alt="Imagen del chisme" class="chisme-image">`;
            }
            
            chismeElement.innerHTML = `
                <div class="chisme-header">
                    <div class="chisme-author">${escapeHTML(chisme.nombre)}</div>
                    <div class="chisme-date">${fechaFormateada}</div>
                </div>
                <div class="chisme-content">${escapeHTML(chisme.chisme)}</div>
                ${imagenHTML}
            `;
            
            chismesList.appendChild(chismeElement);
        });
    }
    
    // Función para evitar inyección de HTML
    function escapeHTML(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    // Limpiar el intervalo cuando la página se cierre o recargue
    window.addEventListener('beforeunload', () => {
        clearInterval(updateInterval);
    });
});
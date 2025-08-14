document.addEventListener('DOMContentLoaded', () => {
    const cameraStream = document.getElementById('camera-stream');
    const cameraPlaceholder = document.querySelector('.camera-placeholder');
    const dPadButtons = document.querySelectorAll('.d-pad-button');
    const powerButton = document.getElementById('power-button');
    const settingsButton = document.getElementById('settings-button');
    const settingsModal = document.getElementById('settings-modal');
    const closeModalButton = document.querySelector('.close-button');
    const cameraSelect = document.getElementById('camera-select');
    const cameraToggleButton = document.getElementById('camera-toggle');
    const statusDisplay = document.getElementById('status-display');

    // Botones de luces
    const headlightsButton = document.getElementById('headlights-button');
    const taillightsButton = document.getElementById('taillights-button');
    const emergencyButton = document.getElementById('emergency-button');

    let isPoweredOn = false;
    let currentStream = null;
    let cameras = [];
    let activeCameraIndex = 0;
    let simulatedBattery = 100;
    
    // Estado de las luces
    let lights = {
        headlights: false,
        taillights: false,
        emergency: false
    };

    // --- Funciones de la Interfaz ---

    const updateStatusDisplay = () => {
        statusDisplay.innerHTML = `
            <div class="status-item"><span class="status-label">Batería:</span> ${simulatedBattery.toFixed(1)}%</div>
        `;
    };
    
    // Simular telemetría (solo batería)
    let telemetryInterval = null;
    const startTelemetry = () => {
        if (telemetryInterval) clearInterval(telemetryInterval);
        telemetryInterval = setInterval(() => {
            if (isPoweredOn) {
                simulatedBattery -= 0.05;
                if (simulatedBattery <= 0) {
                    simulatedBattery = 0;
                    togglePower(false);
                }
                updateStatusDisplay();
            }
        }, 1000);
    };

    // --- Control de la Cámara ---

    const getCameras = async () => {
        try {
            const devices = await navigator.mediaDevices.enumerateDevices();
            cameras = devices.filter(device => device.kind === 'videoinput');
            cameraSelect.innerHTML = '';
            if (cameras.length > 0) {
                cameras.forEach((camera, index) => {
                    const option = document.createElement('option');
                    option.value = camera.deviceId;
                    option.textContent = camera.label || `Cámara ${index + 1}`;
                    cameraSelect.appendChild(option);
                });
            } else {
                const option = document.createElement('option');
                option.textContent = 'No se encontraron cámaras';
                cameraSelect.appendChild(option);
            }
        } catch (err) {
            console.error('Error al enumerar dispositivos:', err);
        }
    };

    const startCamera = async (deviceId) => {
        if (currentStream) {
            currentStream.getTracks().forEach(track => track.stop());
        }

        const constraints = {
            video: { deviceId: deviceId ? { exact: deviceId } : undefined }
        };

        try {
            currentStream = await navigator.mediaDevices.getUserMedia(constraints);
            cameraStream.srcObject = currentStream;
            cameraStream.style.display = 'block';
            cameraPlaceholder.style.display = 'none';
        } catch (err) {
            console.error('Error al acceder a la cámara:', err);
            cameraPlaceholder.textContent = 'Error: No se pudo acceder a la cámara.';
        }
    };

    const stopCamera = () => {
        if (currentStream) {
            currentStream.getTracks().forEach(track => track.stop());
        }
        cameraStream.style.display = 'none';
        cameraPlaceholder.style.display = 'block';
    };

    // --- Lógica de Botones y Eventos ---

    const togglePower = (state) => {
        if (state === false || (isPoweredOn && state === undefined)) {
            isPoweredOn = false;
            powerButton.classList.remove('active');
            stopCamera();
            console.log("Sistema Apagado.");
        } else if (state === true || (!isPoweredOn && state === undefined)) {
            isPoweredOn = true;
            powerButton.classList.add('active');
            const deviceId = cameraSelect.value;
            startCamera(deviceId);
            console.log("Sistema Encendido.");
        }
        updateStatusDisplay();
    };

    powerButton.addEventListener('click', () => togglePower());

    cameraToggleButton.addEventListener('click', () => {
        if (!isPoweredOn || cameras.length <= 1) return;
        activeCameraIndex = (activeCameraIndex + 1) % cameras.length;
        const deviceId = cameras[activeCameraIndex].deviceId;
        startCamera(deviceId);
        cameraSelect.value = deviceId;
    });

    settingsButton.addEventListener('click', () => {
        settingsModal.style.display = 'block';
    });
    closeModalButton.addEventListener('click', () => {
        settingsModal.style.display = 'none';
    });
    window.addEventListener('click', (event) => {
        if (event.target === settingsModal) {
            settingsModal.style.display = 'none';
        }
    });

    cameraSelect.addEventListener('change', (event) => {
        if (isPoweredOn) {
            startCamera(event.target.value);
        }
    });

    // Lógica de los botones del D-pad
    dPadButtons.forEach(button => {
        const direction = button.dataset.direction;

        button.addEventListener('mousedown', () => {
            if (!isPoweredOn) return;
            console.log(`Botón ${direction} presionado`);
        });

        button.addEventListener('mouseup', () => {
            if (!isPoweredOn) return;
            console.log(`Botón ${direction} soltado`);
        });

        button.addEventListener('mouseleave', () => {
            if (!isPoweredOn) return;
            console.log(`Cursor salió de ${direction}`);
        });
    });

    // Lógica de los botones de luces
    headlightsButton.addEventListener('click', () => {
        if (!isPoweredOn) return;
        lights.headlights = !lights.headlights;
        headlightsButton.classList.toggle('active', lights.headlights);
        console.log(`Luces delanteras: ${lights.headlights ? 'Encendidas' : 'Apagadas'}`);
    });
    
    taillightsButton.addEventListener('click', () => {
        if (!isPoweredOn) return;
        lights.taillights = !lights.taillights;
        taillightsButton.classList.toggle('active', lights.taillights);
        console.log(`Luces traseras: ${lights.taillights ? 'Encendidas' : 'Apagadas'}`);
    });

    emergencyButton.addEventListener('click', () => {
        if (!isPoweredOn) return;
        lights.emergency = !lights.emergency;
        emergencyButton.classList.toggle('active', lights.emergency);
        console.log(`Luces de emergencia: ${lights.emergency ? 'Encendidas' : 'Apagadas'}`);
    });

    // Inicialización al cargar la página
    getCameras().then(() => {
        updateStatusDisplay();
        startTelemetry();
    });
});
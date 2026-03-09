import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

 // --- 1. Инициализация сцены, камеры и рендерера ---
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x000000); // Темный фон

        const heroElement = document.querySelector('.hero');
        
        const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
        camera.position.set(5, 2, 8); // Устанавливаем камеру подальше

        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.shadowMap.enabled = true; // Включаем тени, если нужны

        heroElement.prepend(renderer.domElement);
        // --- 2. Управление камерой (OrbitControls) ---
        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true; // Включаем инерцию для плавности
        controls.target.set(0, 1, 0);

        // --- 3. Освещение (важно для GLB, иначе модель будет черной) ---
        // Ambient light (базовое освещение)
        const ambientLight = new THREE.AmbientLight(0x404060);
        scene.add(ambientLight);

        // Directional light (основной источник, дающий тени)
        const dirLight = new THREE.DirectionalLight(0xffffff, 1);
        dirLight.position.set(2, 5, 3);
        scene.add(dirLight);

        // Задний свет, чтобы подсветить тени
        const backLight = new THREE.DirectionalLight(0xffffff, 0.5);
        backLight.position.set(-2, 1, -3);
        scene.add(backLight);

        // --- 4. Загрузка GLB модели ---
        const loader = new GLTFLoader();
        
        // Укажите путь к вашему .glb файлу
        // Модель можно взять например с Sketchfab или создать самому
        loader.load(
            // URL модели
            'laptop.glb', 
            
            // Функция, вызываемая при успешной загрузке
            (gltf) => {
                const model = gltf.scene;
                scene.add(model);
                console.log('Модель успешно загружена!');
                
                // Опционально: центрируем и масштабируем модель
                // Для этого нужно вычислить bounding box модели
                // (упрощенно - если модель большая/маленькая)
            },
            
            // Функция, отслеживающая прогресс загрузки
            (xhr) => {
                console.log(`Загрузка: ${(xhr.loaded / xhr.total * 100)}% завершено`);
            },
            
            // Функция, вызываемая при ошибке
            (error) => {
                console.error('Ошибка загрузки модели:', error);
            }
        );

        // --- 5. Анимационный цикл ---
        function animate() {
            requestAnimationFrame(animate);

            // Обновляем управление (для инерции)
            controls.update();

            // Рендерим сцену
            renderer.render(scene, camera);
        }
        animate();

        // --- 6. Обработка изменения размера окна ---
        window.addEventListener('resize', onWindowResize, false);
        function onWindowResize() {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        }
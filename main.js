import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// --- 1. Инициализация сцены, камеры и рендерера ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000); // Немного светлее для контраста

const heroElement = document.querySelector('.hero');

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(5, 2, 8);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.setPixelRatio(window.devicePixelRatio);

heroElement.prepend(renderer.domElement);

// --- 2. Управление камерой - ОТКЛЮЧАЕМ для автономного поворота ---
// const controls = new OrbitControls(camera, renderer.domElement);
// controls.enableDamping = true;
// controls.target.set(0, 1, 0);

// --- 3. Освещение ---
// Ambient light
const ambientLight = new THREE.AmbientLight(0x404060);
scene.add(ambientLight);

// Directional light (основной)
const dirLight = new THREE.DirectionalLight(0xffffff, 1);
dirLight.position.set(2, 5, 3);
scene.add(dirLight);

// Задний свет
const backLight = new THREE.DirectionalLight(0xffffff, 0.5);
backLight.position.set(-2, 1, -3);
scene.add(backLight);

// Добавим точечный свет для подсветки
const pointLight = new THREE.PointLight(0x4466ff, 0.5);
pointLight.position.set(1, 2, 2);
scene.add(pointLight);

// --- 4. Переменные для модели и анимации ---
let model = null;
let mouseX = 0, mouseY = 0;

// Начальные углы поворота (в радианах)
// Используйте degToRad если удобнее в градусах
const degToRad = (deg) => deg * Math.PI / 180;

// БАЗОВЫЕ УГЛЫ - НАСТРОЙТЕ ПОД СВОЮ МОДЕЛЬ
const baseRotation = {
    x: degToRad(15),  // 15 градусов по X (наклон вперед)
    y: degToRad(-180),  // 30 градусов по Y (поворот вправо)
    z: degToRad(0)    // 0 градусов по Z (без вращения)
};

// Текущие и целевые углы для плавности
let currentRotation = { ...baseRotation };
let targetRotation = { ...baseRotation };

// Чувствительность к движению мыши
const sensitivity = {
    x: 0.2,  // Чувствительность по вертикали
    y: 0.3   // Чувствительность по горизонтали
};

// --- 5. Загрузка GLB модели ---
const loader = new GLTFLoader();

loader.load(
    'laptop.glb',
    
    // Успешная загрузка
    (gltf) => {
        model = gltf.scene;
        
        // Центрируем модель
        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        
        // Смещаем в центр
        // model.position.sub(center);
        model.position.y += 1.5;  // Положительные значения = вверх
    
        // Сдвинуть вправо (по X)  
        model.position.x += 1.5;   // Положительные = вправо, отрицательные = влево
    
        // Сдвинуть вперед/назад (по Z)
        model.position.z -= 3;
        
        // Масштабируем если нужно (подгоняем под размер сцены)
        const maxDim = Math.max(size.x, size.y, size.z);
        if (maxDim > 3) {
            const scale = 3 / maxDim;
            model.scale.setScalar(scale);
        }
        
        // Устанавливаем начальный поворот
        model.rotation.x = baseRotation.x;
        model.rotation.y = baseRotation.y;
        model.rotation.z = baseRotation.z;
        
        // Добавляем модель на сцену
        scene.add(model);
        console.log('Модель успешно загружена!');
        
        // Добавим вспомогательную сетку и оси для отладки (можно убрать)
        // const gridHelper = new THREE.GridHelper(10, 20, 0x888888, 0x444444);
        // scene.add(gridHelper);
        // const axesHelper = new THREE.AxesHelper(5);
        // scene.add(axesHelper);
    },
    
    // Прогресс загрузки
    (xhr) => {
        console.log(`Загрузка: ${(xhr.loaded / xhr.total * 100)}% завершено`);
    },
    
    // Ошибка
    (error) => {
        console.error('Ошибка загрузки модели:', error);
    }
);

// --- 6. Обработка движения мыши ---
window.addEventListener('mousemove', (event) => {
    if (!model) return;
    
    // Нормализуем координаты мыши от -1 до 1
    mouseX = (event.clientX / window.innerWidth) * 2 - 1;
    mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
    
    // Рассчитываем целевые углы: база + влияние мыши
    targetRotation.y = baseRotation.y + mouseX * sensitivity.y;
    targetRotation.x = baseRotation.x + mouseY * sensitivity.x;
    
    // Ограничиваем углы, чтобы модель не переворачивалась
    targetRotation.x = Math.max(degToRad(-10), Math.min(degToRad(40), targetRotation.x));
    targetRotation.y = Math.max(degToRad(-45), Math.min(degToRad(45), targetRotation.y));
});

// --- 7. Анимационный цикл ---
function animate() {
    requestAnimationFrame(animate);
    
    if (model) {
        // Плавная интерполяция к целевым углам
        // Коэффициент 0.1 = плавность, меньше - плавнее, но медленнее
        currentRotation.x += (targetRotation.x - currentRotation.x) * 0.1;
        currentRotation.y += (targetRotation.y - currentRotation.y) * 0.1;
        
        // Применяем поворот к модели
        model.rotation.x = currentRotation.x;
        model.rotation.y = currentRotation.y;
        
        // Можно добавить легкое покачивание
        // model.rotation.z = Math.sin(Date.now() * 0.001) * 0.02;
    }
    
    // Альтернатива: если хотите сохранить OrbitControls для отладки, 
    // но тогда модель не будет реагировать на мышь автоматически
    // controls.update();
    
    renderer.render(scene, camera);
}

animate();

// --- 8. Обработка изменения размера окна ---
window.addEventListener('resize', onWindowResize, false);
function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// --- 9. Опционально: сброс позиции при уходе мыши с окна ---
window.addEventListener('mouseleave', () => {
    // Плавно возвращаем к базовым углам
    targetRotation.x = baseRotation.x;
    targetRotation.y = baseRotation.y;
});
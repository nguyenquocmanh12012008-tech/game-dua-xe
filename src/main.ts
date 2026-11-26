import * as THREE from 'three';
import './ui/styles.css';
import { GameScene } from './game/scene';

const app = document.getElementById('app')!;
const stage = document.createElement('div');
stage.className = 'stage';
app.appendChild(stage);

const game = new GameScene(stage);
const car = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.8, 3), new THREE.MeshLambertMaterial({ color: 0x1b6c80 }));
car.position.y = 0.5;
car.castShadow = true;
game.scene.add(car);
game.start();

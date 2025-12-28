import { useEffect, useRef } from 'react';
import Matter from 'matter-js';
import { generateMaze, createMazeWalls, MazeConfig } from './mazePhysics';

export const useMazeGame = (sceneRef: React.RefObject<HTMLDivElement>) => {
  const engineRef = useRef<Matter.Engine | null>(null);
  const renderRef = useRef<Matter.Render | null>(null);

  useEffect(() => {
    if (!sceneRef.current) return;

    const { Engine, Render, Runner, World, Bodies, MouseConstraint, Mouse, Body, Events } = Matter;

    const width = window.innerWidth;
    const height = window.innerHeight;
    const cellsHorizontal = 10;
    const cellsVertical = 8;
    const unitLengthX = width / cellsHorizontal;
    const unitLengthY = height / cellsVertical;

    const config: MazeConfig = {
      width,
      height,
      cellsHorizontal,
      cellsVertical,
      unitLengthX,
      unitLengthY
    };

    const engine = Engine.create();
    engine.world.gravity.y = 0;
    const { world } = engine;
    engineRef.current = engine;

    const render = Render.create({
      element: sceneRef.current,
      engine: engine,
      options: {
        wireframes: false,
        width,
        height
      }
    });
    renderRef.current = render;

    Render.run(render);
    Runner.run(Runner.create(), engine);

    World.add(world, MouseConstraint.create(engine, {
      mouse: Mouse.create(render.canvas)
    }));

    const walls = [
      Bodies.rectangle(width / 2, 0, width, 2, { isStatic: true }),
      Bodies.rectangle(width / 2, height, width, 2, { isStatic: true }),
      Bodies.rectangle(0, height / 2, 2, height, { isStatic: true }),
      Bodies.rectangle(width, height / 2, 2, height, { isStatic: true }),
    ];
    World.add(world, walls);

    const maze = generateMaze(cellsVertical, cellsHorizontal);
    createMazeWalls(maze, config, world);

    const goal = Bodies.rectangle(
      width - unitLengthX / 2,
      height - unitLengthY / 2,
      unitLengthX * 0.7,
      unitLengthY * 0.7,
      {
        isStatic: true,
        label: 'goal',
        render: {
          fillStyle: '#4ade80'
        }
      }
    );
    World.add(world, goal);

    const ballRadius = Math.min(unitLengthX, unitLengthY) / 4;
    const ball = Bodies.circle(
      unitLengthX / 2,
      unitLengthY / 2,
      ballRadius,
      {
        label: 'ball',
        render: {
          fillStyle: '#ef4444'
        }
      }
    );
    World.add(world, ball);

    const handleKeyDown = (event: KeyboardEvent) => {
      const { x, y } = ball.velocity;
      if (event.key === 'w' || event.key === 'W') {
        Body.setVelocity(ball, { x, y: y - 5 });
      }
      if (event.key === 'd' || event.key === 'D') {
        Body.setVelocity(ball, { x: x + 5, y });
      }
      if (event.key === 's' || event.key === 'S') {
        Body.setVelocity(ball, { x, y: y + 5 });
      }
      if (event.key === 'a' || event.key === 'A') {
        Body.setVelocity(ball, { x: x - 5, y });
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    Events.on(engine, 'collisionStart', (event) => {
      event.pairs.forEach((collision) => {
        const labels = ['ball', 'goal'];

        if (labels.includes(collision.bodyA.label) && labels.includes(collision.bodyB.label)) {
          world.gravity.y = 1;
          world.bodies.forEach((body) => {
            if (body.label === 'wall') {
              Body.setStatic(body, false);
            }
          });
        }
      });
    });

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (renderRef.current) {
        Render.stop(renderRef.current);
        renderRef.current.canvas.remove();
        renderRef.current.textures = {};
      }
      if (engineRef.current) {
        World.clear(engineRef.current.world, false);
        Engine.clear(engineRef.current);
      }
    };
  }, [sceneRef]);

  return { engineRef, renderRef };
};

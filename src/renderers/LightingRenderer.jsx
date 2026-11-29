export default function LightingRenderer({ environment }) {
  const { lighting, ground } = environment;
  return (
    <>
      <ambientLight color={lighting.ambientColor} intensity={lighting.ambient * 0.6} />
      <hemisphereLight args={[lighting.ambientColor, ground, lighting.ambient * 0.5]} />
      <directionalLight position={lighting.position} color={lighting.color} intensity={lighting.intensity}
        castShadow shadow-mapSize={[512, 512]} shadow-camera-left={-25} shadow-camera-right={25}
        shadow-camera-top={25} shadow-camera-bottom={-25} shadow-camera-near={0.5}
        shadow-camera-far={80} shadow-normalBias={0.02} />
    </>
  );
}

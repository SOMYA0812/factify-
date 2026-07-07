import Galaxy from './Galaxy';

export default function AppBackdrop() {
  return (
    <div className="fixed inset-0 z-0 bg-[#08070b]">
      <Galaxy
        mouseRepulsion
        mouseInteraction
        density={1}
        glowIntensity={0.3}
        saturation={0}
        hueShift={140}
        repulsionStrength={0.42}
        twinkleIntensity={0.3}
        rotationSpeed={0.1}
        autoCenterRepulsion={0}
        starSpeed={0.5}
        speed={1}
        transparent={false}
      />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,7,11,0.08),rgba(8,7,11,0.88))]" />
    </div>
  );
}

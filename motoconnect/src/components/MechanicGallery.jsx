export function MechanicGallery() {
  const images = [
    { src: "/stock1.jpg", alt: "Workshop interior" },
    { src: "/stock2.jpg", alt: "Mechanic at work" },
    { src: "/stock4.jpg", alt: "Garage equipment" },
  ];

  return (
    <div>
      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin">
        {images.map(({ src, alt }) => (
          <img
            key={src}
            src={src}
            alt={alt}
            className="rounded-xl w-72 h-48 object-cover shrink-0 border border-border"
          />
        ))}
      </div>
    </div>
  );
}

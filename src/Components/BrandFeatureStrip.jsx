
function BrandFeatureStrip() {
  const features = [
    {
      title: "PASTURE RAISED",
      subtitle: "DAIRY",
      Icon: Beef,
    },
    {
      title: "PURE &",
      subtitle: "HONEST GHEE",
      Icon: Milk,
    },
    {
      title: "FRESH FROM",
      subtitle: "OUR FIELDS",
      Icon: Wheat,
    },
    {
      title: "INSPIRED BY",
      subtitle: "NATURE",
      Icon: Mountain,
    },
  ];

  return (
    <div className="brand-feature-strip">
      {features.map(({ title, subtitle, Icon }, index) => (
        <div
          className="brand-feature-item"
          key={title}
          style={{ "--feature-index": index }}
        >
          <div className="brand-feature-icon-wrap">
            <Icon className="brand-feature-icon" />
          </div>

          <div className="brand-feature-copy">
            <span>{title}</span>
            <span>{subtitle}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

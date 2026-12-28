const StepCard = ({ number = "01", title, description, art }) => (
  <li className="step-card">
    <img className="step-art" src={`/art/${art}.svg`} width="230" height="180" alt="" loading="lazy" decoding="async" />
    <div>
      <h3 className="font-bold text-lg mb-2 text-(--ink)">
        <span className="step-number">{number}</span> {title}
      </h3>
      <p className="text-body-sm text-(--ink-soft) leading-relaxed">
        {description}
      </p>
    </div>
  </li>
);
export default StepCard;

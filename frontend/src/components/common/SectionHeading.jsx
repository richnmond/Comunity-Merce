export default function SectionHeading({ eyebrow, title, description, centered = false }) {
  return (
    <div className={centered ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      {eyebrow && (
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#557845]">
          {eyebrow}
        </p>
      )}
      <h2 className="text-3xl font-semibold tracking-[-0.04em] text-[#17251d] sm:text-4xl">{title}</h2>
      {description && <p className="mt-4 leading-7 text-[#69776e]">{description}</p>}
    </div>
  );
}

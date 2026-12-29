export default function PageHeader({ title, subtitle }) {
  return (
    <div className="mb-6 text-center">
      <h1 className="font-urdu text-3xl font-bold leading-loose text-[#667eea] md:text-4xl">{title}</h1>
      {subtitle && <p className="mt-2 text-gray-600">{subtitle}</p>}
    </div>
  );
}

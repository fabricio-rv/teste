type Props = {
  label: string;
  value: string;
};

export function InfoView({ label, value }: Props) {
  return (
    <div className="flex items-center gap-1 flex-1 ">
      <h4 className="font-semibold text-zinc-800">{label}</h4>
      <span className="font-normal text-zinc-800">{value}</span>
    </div>
  );
}

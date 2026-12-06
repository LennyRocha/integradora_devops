type Props = {
  tipo: "INSERT" | "UPDATE" | "DELETE";
};

const BitacoraSpan = ({ tipo }: Props) => {
  let style: string;

  switch (tipo) {
    case "INSERT":
      style = "text-green-500 border-green-500";
      break;
    case "UPDATE":
      style = "text-orange-500 border-orange-500";
      break;
    case "DELETE":
      style = "text-red-500 border-red-500";
      break;
  }
  return (
    <span className={`border rounded p-1 ${style}`}>{tipo}</span>
  );
};

export default BitacoraSpan;

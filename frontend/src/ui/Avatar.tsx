interface AvatarProps {
  src?: string;
  name?: string;
  size?: number;
  onPress?: () => void;
}

const Avatar = ({
  src,
  name,
  size,
  onPress,
}: AvatarProps) => {
  const dimension = size || 40;
  const fontSize = dimension * 0.35;
  return onPress ? (
    <button
      type="button"
      className={`aspect-square rounded-full overflow-hidden border-0 p-0 bg-primary-600 hover:bg-primary-700 transition-colors duration-300 cursor-pointer active:scale-95 active:bg-primary-800 ${!onPress ? "pointer-events-none" : ""}`}
      style={{
        width: dimension,
        height: dimension,
      }}
      onClick={onPress}
    >
      {src ? (
        <img
          src={src}
          alt={name || "avatar"}
          className="w-full h-full object-cover"
        />
      ) : (
        <span
          className="flex items-center justify-center w-full h-full text-white font-bold"
          style={{ fontSize }}
        >
          {name?.charAt(0)}
        </span>
      )}
    </button>
  ) : (
    <div
      className={`aspect-square rounded-full overflow-hidden border-0 p-0 bg-primary-600 hover:bg-primary-700 transition-colors duration-300 cursor-pointer active:scale-95 active:bg-primary-800 ${!onPress ? "pointer-events-none" : ""}`}
      style={{
        width: dimension,
        height: dimension,
      }}
    >
      {src ? (
        <img
          src={src}
          alt={name || "avatar"}
          className="w-full h-full object-cover"
        />
      ) : (
        <span
          className="flex items-center justify-center w-full h-full text-white font-bold"
          style={{ fontSize }}
        >
          {name?.charAt(0)}
        </span>
      )}
    </div>
  );
};

export default Avatar;

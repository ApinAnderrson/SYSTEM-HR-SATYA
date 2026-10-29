
export default function AvatarDisplay({employeeName = ""}){
    return (
        <img
            src={`https://api.dicebear.com/10.x/big-smile/svg?hairColorFill=linear&seed=${employeeName}`}
            alt={`Avatar ${employeeName}`}
            className="h-7 w-7 shrink-0 rounded-xl object-cover"
        />
    );
}
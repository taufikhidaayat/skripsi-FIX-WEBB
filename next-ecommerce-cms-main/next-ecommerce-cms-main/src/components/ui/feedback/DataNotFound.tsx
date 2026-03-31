import { HiOutlineInboxStack } from "react-icons/hi2";

type DataNotFoundProps = {
    title?: string;
    description?: string;
    className?: string;
};

export const DataNotFound = (props: DataNotFoundProps) => {
    const {
        title = "Data Tidak Ditemukan",
        description = "Belum ada data untuk ditampilkan saat ini.",
        className,
    } = props;

    return (
        <div
            className={
                className ||
                "flex flex-col items-center justify-center py-12 text-center"
            }
        >
            <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center mb-4">
                <HiOutlineInboxStack className="text-gray-400 text-2xl" />
            </div>
            <h3 className="text-base font-semibold text-gray-700 mb-1">
                {title}
            </h3>
            <p className="text-sm text-gray-400 max-w-sm">
                {description}
            </p>
        </div>
    );
};

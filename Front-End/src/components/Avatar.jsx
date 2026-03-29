import { useState, useRef } from "react"
import { FaUser, FaPlus, FaTimes } from "react-icons/fa"
import Cropper from "react-easy-crop"

export default function Avatar({ onAvatarChange, src }) {
    const [preview, setPreview] = useState(src || null)
    const [file, setFile] = useState(null)
    const [rawImage, setRawImage] = useState(null)
    const [cropping, setCropping] = useState(false)
    const [crop, setCrop] = useState({ x: 0, y: 0 })
    const [zoom, setZoom] = useState(1)
    const [croppedAreaPixels, setCroppedAreaPixels] = useState(null)
    const inputRef = useRef(null)

    const handleImageChange = (e) => {
        const selected = e.target.files[0]
        if (selected) {
            const url = URL.createObjectURL(selected)
            setRawImage(url)
            setCropping(true)
        }
    }

    const onCropComplete = (_, croppedAreaPixels) => {
        setCroppedAreaPixels(croppedAreaPixels)
    }

    const getCroppedFile = (imageSrc, crop) => {
        return new Promise((resolve, reject) => {
            const image = new Image()
            image.src = imageSrc
            image.onload = () => {
                const canvas = document.createElement("canvas")
                canvas.width = crop.width
                canvas.height = crop.height
                const ctx = canvas.getContext("2d")

                ctx.drawImage(
                    image,
                    crop.x,
                    crop.y,
                    crop.width,
                    crop.height,
                    0,
                    0,
                    crop.width,
                    crop.height
                )

                canvas.toBlob((blob) => {
                    if (!blob) {
                        reject(new Error("Canvas is empty"))
                        return
                    }
                    const file = new File([blob], "avatar.jpg", { type: "image/jpeg" })
                    resolve({ file, preview: URL.createObjectURL(file) })
                }, "image/jpeg")
            }
            image.onerror = (error) => reject(error)
        })
    }

    const handleCrop = async () => {
        try {
            const { file, preview } = await getCroppedFile(rawImage, croppedAreaPixels)
            setFile(file)
            setPreview(preview)
            if (onAvatarChange) onAvatarChange(file)
            setCropping(false)
            setRawImage(null)
        } catch (e) {
            console.error(e)
        }
    }

    const handleRemoveImage = () => {
        setFile(null)
        setPreview(null)
        if (inputRef.current) inputRef.current.value = ""
        if (onAvatarChange) onAvatarChange(null)
    }

    return (
        <div className="flex flex-col items-center relative">
            <label
                htmlFor="avatar-upload"
                className={`relative w-35 h-35 rounded-full flex items-center justify-center cursor-pointer overflow-hidden 
                ${!preview ? "border-2 border-dashed border-[#DB4444]" : "border-2 border-[#DB4444]"}
                `}
            >

                {preview ? (
                    <img
                        src={preview}
                        alt="Avatar"
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <FaUser className="text-[#DB4444] text-6xl animate-bouncey" />
                )}

                {!preview && (
                    <div className="absolute bottom-4 right-5 bg-[#DB4444] p-1 rounded-full">
                        <FaPlus className="text-white text-md" />
                    </div>
                )}
            </label>

            {preview && (
                <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="absolute -top-2 right-1 bg-red-500 p-1 rounded-full shadow-md cursor-pointer"
                >
                    <FaTimes className="text-white text-lg" />
                </button>
            )}

            <input
                id="avatar-upload"
                type="file"
                accept="image/*"
                className="hidden"
                ref={inputRef}
                onChange={handleImageChange}
            />

            {cropping && (
                <div className="fixed inset-0 bg-black bg-opacity-70 flex flex-col items-center justify-center z-50">
                    <div className="relative w-[90%] h-[70%] bg-white rounded-lg overflow-hidden">
                        <Cropper
                            image={rawImage}
                            crop={crop}
                            zoom={zoom}
                            aspect={1}
                            onCropChange={setCrop}
                            onZoomChange={setZoom}
                            onCropComplete={onCropComplete}
                        />
                    </div>
                    <div className="flex gap-4 mt-4">
                        <button
                            type="button"
                            onClick={handleCrop}
                            className="bg-green-500 text-white px-4 py-2 rounded-lg"
                        >
                            Crop
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setCropping(false)
                                setRawImage(null)
                            }}
                            className="bg-red-500 text-white px-4 py-2 rounded-lg"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}

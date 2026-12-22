import { useGLTF } from "@react-three/drei"

export default function Apple(props) {
  const model = useGLTF(`${import.meta.env.BASE_URL}models/apple.glb`)

  return (
    <primitive 
      object={model.scene}
      {...props}
    />
  )
}

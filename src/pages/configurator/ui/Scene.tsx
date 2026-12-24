import { useEffect, useImperativeHandle, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'

import {
  aimAtWall,
  bottom,
  CATALOG,
  facesRay,
  faceWall,
  footprint,
  grabOnWall,
  hang,
  type IItem,
  type IRoomState,
  itemSize,
  place,
  roomActions,
  snap
} from '@/entities/room'

import { ContactShadows, Edges, Environment, Lightformer, OrbitControls } from '@react-three/drei'
import { Canvas, type ThreeEvent, useThree } from '@react-three/fiber'
import { type Group, Plane, Vector3 } from 'three'

import { ItemModel } from './ItemModel'
import { Surface } from './Surface'

export interface ISceneHandle {
  /** PNG of the current view without the selection outline */
  snapshot: () => void
}

interface IDrag {
  item: IItem
  invalid: boolean
  offset: Vector3
  plane: Plane
  /** set for wall-mounted items: they are dragged over the walls, not the floor */
  wall?: { along: number; up: number; locked: number | undefined }
}

const Contents = ({ handle }: { handle: React.Ref<ISceneHandle> }) => {
  const dispatch = useDispatch()
  const { size, wall, floor, daylight, items, selected } = useSelector((state: { room: IRoomState }) => {
    return state.room
  })
  const [drag, setDrag] = useState<IDrag | null>(null)
  const outline = useRef<Group>(null)
  const get = useThree((state) => {
    return state.get
  })
  const { width, length, height } = size
  // shortcut: each shadow takes a texture slot of the shader, so only the first lamps cast them
  const shadowed = items
    .filter((item) => {
      return CATALOG[item.type].light !== undefined && !item.off
    })
    .slice(0, 4)
    .map((item) => {
      return item.id
    })

  useImperativeHandle(handle, () => {
    return {
      snapshot: () => {
        const { gl, scene, camera } = get()
        const marker = outline.current

        if (marker) {
          marker.visible = false
        }

        gl.render(scene, camera)
        gl.domElement.toBlob((blob) => {
          if (blob) {
            const link = document.createElement('a')

            link.href = URL.createObjectURL(blob)
            link.download = 'bathroom.png'
            link.click()
            setTimeout(() => {
              URL.revokeObjectURL(link.href)
            })
          }
        })

        if (marker) {
          marker.visible = true
          get().invalidate()
        }
      }
    }
  }, [get])

  // A door is part of its wall: hidden while the camera is behind it. Decided for every render,
  // because the mirror looks at the room through a camera of its own
  useEffect(() => {
    const { scene, invalidate } = get()

    scene.onBeforeRender = (_renderer, _scene, camera) => {
      // by quarter turn of the item on the wall
      const seen = [camera.position.z > -length / 2, camera.position.x > -width / 2, camera.position.z < length / 2, camera.position.x < width / 2]

      scene.traverse((object) => {
        if (typeof object.userData.wall === 'number') {
          object.visible = seen[object.userData.wall]!
        }
      })
    }

    invalidate()
  }, [get, width, length])

  const start = (event: ThreeEvent<PointerEvent>, item: IItem) => {
    // a hidden door must not catch the pointer meant for what is behind it
    if (!event.eventObject.visible) {
      return
    }

    event.stopPropagation()
    ;(event.target as Element).setPointerCapture(event.pointerId)
    dispatch(roomActions.select(item.id))

    // drag on a horizontal plane through the grabbed point
    const plane = new Plane(new Vector3(0, 1, 0), -event.point.y)

    let wall: IDrag['wall']

    if (CATALOG[item.type].y > 0 || CATALOG[item.type].onWall) {
      const { origin, direction } = event.ray
      // an item on a hidden near wall stays on it, otherwise it would jump across the room
      const locked = facesRay(item.turn, direction) ? undefined : item.turn
      const hit = aimAtWall(size, origin, direction, locked)

      wall = hit ? { ...grabOnWall(item, hit), locked } : undefined
    }

    setDrag({ item, invalid: false, plane, wall, offset: new Vector3(item.x - event.point.x, 0, item.z - event.point.z) })
  }

  const move = (event: ThreeEvent<PointerEvent>) => {
    if (!drag) {
      return
    }

    event.stopPropagation()

    let wanted: IItem

    if (drag.wall) {
      const hit = aimAtWall(size, event.ray.origin, event.ray.direction, drag.wall.locked)

      if (!hit) {
        return
      }

      wanted = hang(size, drag.item, hit, drag.wall)
    } else {
      const point = event.ray.intersectPlane(drag.plane, new Vector3())

      if (!point) {
        return
      }

      wanted = faceWall(size, { ...drag.item, x: point.x + drag.offset.x, z: point.z + drag.offset.z })
    }

    const placed = place(size, items, snap(size, items, wanted))

    setDrag({ ...drag, item: placed ?? wanted, invalid: !placed })
  }

  const stop = () => {
    if (drag && !drag.invalid) {
      dispatch(roomActions.update({ id: drag.item.id, patch: { x: drag.item.x, z: drag.item.z, y: drag.item.y, turn: drag.item.turn } }))
    }

    setDrag(null)
  }

  return (
    <>
      <color
        attach="background"
        args={[daylight ? '#dfe3e5' : '#1b1f23']}
      />

      <hemisphereLight args={['#ffffff', '#8a8f94', daylight ? 1.1 : 0.08]} />

      <directionalLight
        position={[2, 4, 3]}
        intensity={daylight ? 1.2 : 0}
      />

      {/* reflections for chrome and mirrors, rendered once from plain panels: no HDR file to download */}
      <Environment
        resolution={128}
        frames={1}
        environmentIntensity={daylight ? 0.6 : 0.08}
      >
        <color
          attach="background"
          args={['#9aa1a6']}
        />

        <Lightformer
          position={[0, 4, 0]}
          rotation-x={Math.PI / 2}
          scale={[6, 6, 1]}
          intensity={2}
        />

        <Lightformer
          position={[4, 2, 4]}
          target={[0, 0, 0]}
          scale={[3, 4, 1]}
          intensity={1.5}
        />
      </Environment>

      <ContactShadows
        position={[0, 0.002, 0]}
        scale={[width, length]}
        far={0.8}
        blur={2}
        opacity={0.55}
      />

      <Surface
        finish={floor}
        width={width}
        height={length}
        position={[0, 0, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      />

      {[
        { span: width, position: [0, height / 2, -length / 2], turn: 0 },
        { span: length, position: [-width / 2, height / 2, 0], turn: 1 },
        { span: width, position: [0, height / 2, length / 2], turn: 2 },
        { span: length, position: [width / 2, height / 2, 0], turn: -1 }
      ].map((side) => {
        return (
          <Surface
            key={side.turn}
            finish={wall}
            width={side.span}
            height={height}
            position={side.position as [number, number, number]}
            rotation={[0, (side.turn * Math.PI) / 2, 0]}
          />
        )
      })}

      {items.map((stored) => {
        const item = drag?.item.id === stored.id ? drag.item : stored
        const { w, d, h } = itemSize(item)
        const floorSize = footprint(item)

        return (
          <group key={item.id}>
            <group
              position={[item.x, 0, item.z]}
              rotation-y={(item.turn * Math.PI) / 2}
              userData={{ wall: CATALOG[item.type].onWall ? item.turn : undefined }}
              onPointerDown={(event) => {
                start(event, item)
              }}
              onPointerMove={move}
              onPointerUp={stop}
              onPointerCancel={stop}
            >
              <ItemModel
                item={item}
                shadow={shadowed.includes(item.id)}
                invalid={drag?.item.id === item.id && drag.invalid}
              />
            </group>

            {selected === item.id && (
              <group
                ref={outline}
                position={[item.x, bottom(item) + h / 2, item.z]}
              >
                <mesh
                  position-y={-(bottom(item) + h / 2) + 0.005}
                  rotation-x={-Math.PI / 2}
                  raycast={() => {
                    return null
                  }}
                >
                  <planeGeometry args={[floorSize.x + 0.08, floorSize.z + 0.08]} />

                  <meshBasicMaterial
                    color="#14b8a6"
                    transparent
                    opacity={0.45}
                  />
                </mesh>

                <mesh
                  rotation-y={(item.turn * Math.PI) / 2}
                  raycast={() => {
                    return null
                  }}
                >
                  <boxGeometry args={[w + 0.02, h + 0.02, d + 0.02]} />

                  <meshBasicMaterial visible={false} />

                  <Edges color="#0f766e" />
                </mesh>
              </group>
            )}
          </group>
        )
      })}

      <OrbitControls
        makeDefault
        enabled={!drag}
        enablePan={false}
        target={[0, 0.8, 0]}
        maxPolarAngle={Math.PI / 2 - 0.05}
        minDistance={1.5}
        maxDistance={12}
      />
    </>
  )
}

export const Scene = ({ handle, label }: { handle: React.Ref<ISceneHandle>; label: string }) => {
  const dispatch = useDispatch()

  return (
    <Canvas
      aria-label={label}
      role="img"
      frameloop="demand"
      shadows="percentage"
      camera={{ position: [2.6, 3.4, 3.8], fov: 45 }}
      onPointerMissed={() => {
        dispatch(roomActions.select(null))
      }}
    >
      <Contents handle={handle} />
    </Canvas>
  )
}

// deno-lint-ignore-file no-explicit-any ban-unused-ignore
import React from "react"
import {
  Card,
  Slider,
  Checkbox,
  Button,
  Stack,
  Text,
  Group,
  Collapse,
} from "@mantine/core"
import { useMediaQuery } from "@mantine/hooks"

export type ControlsProps = {
  fs: number
  setFs: (v: number) => void
  pad: number
  setPad: (v: number) => void
  iw: number
  setIw: (v: number) => void
  bind: number
  setBind: (v: number) => void
  kp: boolean
  setKp: (v: boolean) => void
  wrapFigures: boolean
  setWrapFigures: (v: boolean) => void
}

export function Controls(props: ControlsProps) {
  const {
    fs,
    setFs,
    pad,
    setPad,
    iw,
    setIw,
    bind,
    setBind,
    kp,
    setKp,
    wrapFigures,
    setWrapFigures,
  } = props

  const isSmall = useMediaQuery("(max-width: 768px)")
  const isPrint = useMediaQuery("print")
  const [open, setOpen] = React.useState(false)

  const panel = (
    <Stack gap="md">
      <div>
        <Group justify="space-between" mb={4}>
          <Text size="sm">Font size</Text>
          <Text size="sm" c="dimmed">
            {fs} px
          </Text>
        </Group>
        <Slider
          label={null}
          value={fs}
          onChange={setFs}
          min={8}
          max={28}
          step={0.25}
        />
      </div>
      <div>
        <Group justify="space-between" mb={4}>
          <Text size="sm">Page padding</Text>
          <Text size="sm" c="dimmed">
            {pad} px
          </Text>
        </Group>
        <Slider label={null} value={pad} onChange={setPad} min={0} max={64} />
      </div>
      <div>
        <Group justify="space-between" mb={4}>
          <Text size="sm">Image width</Text>
          <Text size="sm" c="dimmed">
            {iw} %
          </Text>
        </Group>
        <Slider label={null} value={iw} onChange={setIw} min={10} max={100} />
      </div>
      <div>
        <Group justify="space-between" mb={4}>
          <Text size="sm">Binding margin</Text>
          <Text size="sm" c="dimmed">
            {bind} mm
          </Text>
        </Group>
        <Slider label={null} value={bind} onChange={setBind} min={0} max={30} />
      </div>
      <Checkbox
        checked={kp}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
          setKp(e.currentTarget.checked)
        }
        label="Keep paragraphs together"
      />
      <Checkbox
        checked={wrapFigures}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
          setWrapFigures(e.currentTarget.checked)
        }
        label="Wrap figures"
      />
    </Stack>
  )

  return (
    <div id="controls" style={isPrint ? { display: "none" } : {}}>
      {isSmall ? (
        <Card
          shadow="sm"
          p="sm"
          w="100%"
          style={{ position: "fixed", top: 0, zIndex: 1000 }}
        >
          <Stack gap="sm">
            <Group justify="space-between">
              <Text fw={600}>Print settings</Text>
              <Button
                variant="subtle"
                size="xs"
                onClick={() => setOpen((v) => !v)}
              >
                {open ? "Hide" : "Show"}
              </Button>
            </Group>
            <Collapse in={open}>{panel}</Collapse>
          </Stack>
        </Card>
      ) : (
        <Card
          withBorder
          shadow="sm"
          p="lg"
          style={{
            position: "fixed",
            top: "1rem",
            right: "1rem",
            zIndex: 1000,
            maxWidth: "500px",
          }}
        >
          {panel}
        </Card>
      )}
    </div>
  )
}

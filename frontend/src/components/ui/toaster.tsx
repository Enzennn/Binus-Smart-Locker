"use client"

import {
  Toaster as ChakraToaster,
  Portal,
  Stack,
  Toast,
  createToaster,
} from "@chakra-ui/react"

export const toaster = createToaster({
  placement: "bottom-end",
  pauseOnPageIdle: true,
})

export const Toaster = () => {
  return (
    <Portal>
      <ChakraToaster toaster={toaster} insetInline={{ mdDown: "4" }}>
        {(toast) => (
            <Toast.Root 
              width="280px"
              style={{ 
                backgroundColor: toast.type === 'success' ? '#48BB78' : '#E53E3E',
                color: 'white',
                borderRadius: '4px',
                padding: '10px 16px',
                display: 'flex',
                alignItems: 'center',
                boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
              }}
            >
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                width: '20px',
                height: '20px',
                border: '2px solid white',
                borderRadius: '50%',
                marginRight: '10px',
                fontSize: '12px',
                fontWeight: 'bold',
                flexShrink: 0
              }}>
                {toast.type === 'success' ? '✓' : '!'}
              </div>
              <Stack gap="0" flex="1">
                {toast.title && <Toast.Title style={{ fontWeight: '600', fontSize: '14px' }}>{toast.title}</Toast.Title>}
              </Stack>
              <Toast.CloseTrigger 
                style={{ 
                  color: 'white', 
                  cursor: 'pointer',
                  marginLeft: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '18px',
                  fontWeight: 'bold',
                  opacity: 0.9,
                  background: 'transparent',
                  border: 'none',
                  outline: 'none'
                }} 
              >
                ✕
              </Toast.CloseTrigger>
          </Toast.Root>
        )}
      </ChakraToaster>
    </Portal>
  )
}

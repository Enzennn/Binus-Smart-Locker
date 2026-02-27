import { Button, Drawer, VStack, Text, Link, Box, } from "@chakra-ui/react"
import { Lineicons } from '@lineiconshq/react-lineicons';
import { AgendaSolid, AgendaStroke, GraduationCap1Solid, GraduationCap1Stroke, Notebook1Solid, Notebook1Stroke } from '@lineiconshq/free-icons';

const SideNavigationBar = () => {
    return (

        <Box w={"240px"} h={'100vh'} bg="#0097DA" p={4}>
            <VStack h={"100%"} w={"100%"} alignItems={'stretch'}>
                <Link href={'/'} textDecoration={'none'}>
                    <Lineicons icon={GraduationCap1Stroke} size={'18px'} color="white" />
                    <Text font={"Inter"} fontSize={"16px"} fontWeight={'light'} color={'white'}>Dosen</Text>
                </Link>
                <Link href={'/loker'} textDecoration={'none'}>
                    <Lineicons icon={AgendaStroke} size={'18px'} color="white" />
                    <Text font={"Inter"} fontSize={"16px"} fontWeight={'light'} color={'white'}>Loker</Text>
                </Link>
                <Link href={'/log'} textDecoration={'none'}>
                    <Lineicons icon={Notebook1Stroke} size={'18px'} color="white" />
                    <Text font={"Inter"} fontSize={"16px"} fontWeight={'light'} color={'white'}>Log</Text>
                </Link>
            </VStack>
        </Box>

        // <Drawer.Root open={true} placement={"start"}>
        //     <Drawer.Backdrop />
        //     <Drawer.Positioner>
        //         <Drawer.Content bg="#0097DA" w={"240px"}>
        //             <Drawer.Header>
        //                 <Drawer.Title>Side Navigation Bar</Drawer.Title>
        //             </Drawer.Header>
        //             <Drawer.Body>
        //                 <VStack fontSize={16} fontStyle={'extralight'} align={'stretch'} gap={0} >
        //                     <Button bg={'transparent'} justifyContent={'start'} p={0}>
        //                         <Lineicons icon={GraduationCap1Solid} size={'14px'} color="white" />
        //                         <Text color={'white'}>Dosen</Text>
        //                     </Button>
        //                     <Button bg={'transparent'} justifyContent={'start'} p={0} onClick={() => window.location.href = '/loker'}>
        //                         <Lineicons icon={AgendaSolid} size={'14px'} color="white" />
        //                         <Text color={'white'}>Loker</Text>
        //                     </Button>
        //                     <Button bg={'transparent'} justifyContent={'start'} p={0}>
        //                         <Lineicons icon={Notebook1Solid} size={'14px'} color="white" />
        //                         <Text color={'white'}>Log</Text>
        //                     </Button>
        //                 </VStack>
        //             </Drawer.Body>
        //             <Drawer.Footer />
        //         </Drawer.Content>
        //     </Drawer.Positioner>
        // </Drawer.Root>

    )
}

export default SideNavigationBar
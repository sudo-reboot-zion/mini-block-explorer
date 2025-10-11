import {
    AppConfig,
    showConnect,
    type UserData,
    UserSession
} from "@stacks/connect"
import {useEffect, useState, useMemo} from "react"
import { useRouter } from 'next/navigation'

export function useStacks() {
    const [userData, setUserData] = useState<UserData | null>(null);
    const router = useRouter()

    // Create appConfig and userSession only once using useMemo
    const appConfig = useMemo(() => new AppConfig(["store_write", "publish_data"]), []);
    const userSession = useMemo(() => new UserSession({appConfig}), [appConfig]);

    function connectWallet() {
        console.log('🔌 Connecting wallet...');
        console.log('🔍 Available wallets:');
        if (typeof window !== 'undefined') {
            console.log('  - Leather:', (window as any).LeatherProvider ? '✅ Found' : '❌ Not found');
            console.log('  - Hiro:', (window as any).HiroWalletProvider ? '✅ Found' : '❌ Not found');
        }
        
        showConnect({
            appDetails: {
                name: "Stacks Account History",
                icon: window.location.origin + "/next.svg"
            },
            onFinish: ()=>{
                console.log('✅ Wallet connected successfully!');
                window.location.reload();
            },
            onCancel: () => {
                console.log('❌ User cancelled wallet connection');
            },
            userSession,
        });
    }

    function disconnectWallet() {
        console.log('👋 Disconnecting wallet...');
        userSession.signUserOut();
        router.push('/')
        setUserData(null)
    }

    useEffect(()=>{
        if (typeof window === 'undefined') return;
        
        try {
            console.log('🔍 Checking wallet connection status...');
            
            if(userSession.isUserSignedIn()) {
                const data = userSession.loadUserData();
                setUserData(data);
                console.log('✅ User is signed in:', data);
                console.log('📍 Address:', data.profile.stxAddress.testnet);
                console.log('🔑 Has appPrivateKey:', !!data.appPrivateKey);
            } else if (userSession.isSignInPending()) {
                console.log('⏳ Sign-in pending, handling...');
                userSession.handlePendingSignIn().then((userData)=>{
                    setUserData(userData);
                    console.log('✅ Sign-in completed:', userData);
                })
            } else {
                console.log('❌ No user signed in');
            }
        } catch (error) {
            // Clear corrupted session data
            console.error('❌ Session error, clearing localStorage:', error);
            localStorage.clear();
            window.location.reload();
        }
    },[userSession]) // Add userSession as dependency

    return {userData, connectWallet, disconnectWallet, userSession}
}
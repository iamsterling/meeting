import { Payload } from 'payload'
import React from 'react'

const TestComponent: React.FC = ({
    payload
}: {
    payload: Payload
}) => {
    return <div>
        HELLO
    </div>
}

export default TestComponent
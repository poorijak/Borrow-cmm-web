// =================================================================
// HELPER FUNCTION: ส่ง Notification ไปยัง n8n Webhook
// =================================================================

def sendNotificationToN8n(String status, String stageName, String imageTag, String containerName, String appUrl) {
    script {
        withCredentials([string(credentialsId: 'n8n-webhook', variable: 'N8N_WEBHOOK_URL')]) {
            def payload = [
                project  : env.JOB_NAME,
                stage    : stageName,
                status   : status,
                build    : env.BUILD_NUMBER,
                image    : "${env.DOCKER_REPO}:${imageTag}",
                container: containerName,
                url      : appUrl,
                timestamp: new Date().format("yyyy-MM-dd'T'HH:mm:ssXXX")
            ]
            def body = groovy.json.JsonOutput.toJson(payload)
            try {
                httpRequest acceptType: 'APPLICATION_JSON',
                            contentType: 'APPLICATION_JSON',
                            httpMode: 'POST',
                            requestBody: body,
                            url: N8N_WEBHOOK_URL,
                            validResponseCodes: '200:299'
                echo "n8n webhook (${status}) sent successfully."
            } catch (err) {
                echo "Failed to send n8n webhook (${status}): ${err}"
            }
        }
    }
}

pipeline {
    agent any

    options {
        skipDefaultCheckout(true)
    }

    environment {
        DOCKER_HUB_CREDENTIALS_ID = 'dockerhub-cred'
        DOCKER_REPO               = 'poorijak556/borrow-cmm-web'

        DEV_APP_NAME              = 'borrow-web-dev'
        DEV_URL                   = 'https://borrow-web-dev.bbxst-hub.dev/'
        DEV_HOST_PORT             = '3000'

        PROD_APP_NAME             = 'borrow-web-prod'
        PROD_URL                  = 'https://borrow-web.bbxst-hub.dev/'
        PROD_HOST_PORT            = '3000'

        SSH_CREDENTIALS_ID        = 'remote-deploy-borrow-web'
        REMOTE_USER               = 'deploy'
        REMOTE_HOST_IP            = '192.168.1.54'
        REMOTE_APP_DIR            = '/home/deploy/apps/borrow-web'
    }

    parameters {
        choice(name: 'ACTION', choices: ['Build & Deploy', 'Rollback'], description: 'เลือก Action ที่ต้องการ')
        string(name: 'ROLLBACK_TAG', defaultValue: '', description: 'สำหรับ Rollback: ใส่ Image Tag ที่ต้องการ (เช่น Git Hash หรือ dev-123)')
        choice(name: 'ROLLBACK_TARGET', choices: ['dev', 'prod'], description: 'สำหรับ Rollback: เลือกว่าจะ Rollback ที่ Environment ไหน')
    }

    stages {
        stage('Checkout') {
            when { expression { params.ACTION == 'Build & Deploy' } }
            steps {
                echo 'Checking out code...'
                checkout scm
            }
        }

        stage('Build & Push Docker Image') {

            options {
                retry(3)
            }

            when { expression { params.ACTION == 'Build & Deploy' } }
            steps {
                script {
                    def imageTag = (env.BRANCH_NAME == 'main') ? sh(script: 'git rev-parse --short HEAD', returnStdout: true).trim() : "dev-${env.BUILD_NUMBER}"
                    env.IMAGE_TAG = imageTag

                    docker.withRegistry('https://index.docker.io/v1/', DOCKER_HUB_CREDENTIALS_ID) {
                        echo "Building image: ${DOCKER_REPO}:${env.IMAGE_TAG}"
                        def apiUrl = (env.BRANCH_NAME == 'main') ? 'https://borrow-api.bbxst-hub.dev' : 'https://borrow-api-dev.bbxst-hub.dev'
                        def customImage = docker.build("${DOCKER_REPO}:${env.IMAGE_TAG}", "-f Dockerfile --target production --build-arg API_INTERNAL_URL=http://192.168.1.55:3001 --build-arg NEXT_PUBLIC_API_URL=${apiUrl} --build-arg NEXT_PUBLIC_R2_PUBLIC_BASE_URL=https://pub-fc617485688f4d8882eb3b12e10bad97.r2.dev .")

                        echo 'Pushing images to Docker Hub...'
                        retry(3) {
                            customImage.push()
                        }
                        if (env.BRANCH_NAME == 'main') {
                            retry(3) {
                                customImage.push('latest')
                            }
                        }
                    }
                }
            }
        }

        stage('Deploy to DEV (Remote Server)') {
            when {
                expression { params.ACTION == 'Build & Deploy' }
                branch 'develop'
            }
            steps {
                script {
                    def deployCmd = """
                        echo 'Deploying container ${DEV_APP_NAME} on REMOTE server...'
                        docker pull ${DOCKER_REPO}:${env.IMAGE_TAG}
                        docker stop ${DEV_APP_NAME} || true
                        docker rm ${DEV_APP_NAME} || true
                        docker run -d --name ${DEV_APP_NAME} -p ${DEV_HOST_PORT}:3000 --env-file ${REMOTE_APP_DIR}/.env -e TZ=Asia/Bangkok --restart unless-stopped ${DOCKER_REPO}:${env.IMAGE_TAG}
                        docker image prune -af || true
                        docker ps --filter name=${DEV_APP_NAME} --format 'table {{.Names}}\t{{.Image}}\t{{.Status}}'
                    """

                    sshagent(credentials: [env.SSH_CREDENTIALS_ID]) {
                        sh "ssh -o StrictHostKeyChecking=no ${env.REMOTE_USER}@${env.REMOTE_HOST_IP} \"${deployCmd}\""
                    }
                }
            }
            post {
                success {
                    sendNotificationToN8n('success', 'Deploy to DEV (Remote Server)', env.IMAGE_TAG, env.DEV_APP_NAME, env.DEV_URL)
                }
            }
        }

        stage('Approval for Production') {
            when {
                expression { params.ACTION == 'Build & Deploy' }
                branch 'main'
            }
            steps {
                timeout(time: 1, unit: 'HOURS') {
                    input message: "Deploy image tag '${env.IMAGE_TAG}' to PRODUCTION (Remote Server: ${REMOTE_HOST_IP} on port ${PROD_HOST_PORT})?"
                }
            }
        }

        stage('Deploy to PRODUCTION (Remote Server)') {
            when {
                expression { params.ACTION == 'Build & Deploy' }
                branch 'main'
            }
            steps {
                script {
                    def deployCmd = """
                        echo 'Deploying container ${PROD_APP_NAME} on REMOTE server...'
                        docker pull ${DOCKER_REPO}:${env.IMAGE_TAG}
                        docker stop ${PROD_APP_NAME} || true
                        docker rm ${PROD_APP_NAME} || true
                        docker run -d --name ${PROD_APP_NAME} -p ${PROD_HOST_PORT}:3000 --env-file ${REMOTE_APP_DIR}/.env -e TZ=Asia/Bangkok --restart unless-stopped ${DOCKER_REPO}:${env.IMAGE_TAG}
                        docker image prune -af || true
                        docker ps --filter name=${PROD_APP_NAME} --format 'table {{.Names}}\t{{.Image}}\t{{.Status}}'
                    """

                    sshagent(credentials: [env.SSH_CREDENTIALS_ID]) {
                        sh "ssh -o StrictHostKeyChecking=no ${env.REMOTE_USER}@${env.REMOTE_HOST_IP} \"${deployCmd}\""
                    }
                }
            }
            post {
                success {
                    sendNotificationToN8n('success', 'Deploy to PRODUCTION (Remote Server)', env.IMAGE_TAG, env.PROD_APP_NAME, env.PROD_URL)
                }
            }
        }

        stage('Execute Rollback (Remote)') {
            when { expression { params.ACTION == 'Rollback' } }
            steps {
                script {
                    if (params.ROLLBACK_TAG.trim().isEmpty()) {
                        error "เมื่อเลือก Rollback กรุณาระบุ 'ROLLBACK_TAG'"
                    }

                    def targetAppName = (params.ROLLBACK_TARGET == 'dev') ? DEV_APP_NAME : PROD_APP_NAME
                    def targetUrl = (params.ROLLBACK_TARGET == 'dev') ? DEV_URL : PROD_URL
                    def imageToDeploy = "${DOCKER_REPO}:${params.ROLLBACK_TAG.trim()}"

                    echo "ROLLING BACK ${params.ROLLBACK_TARGET.toUpperCase()} on REMOTE server to image: ${imageToDeploy}"

                    def deployCmd = """
                        docker pull ${imageToDeploy}
                        docker stop ${targetAppName} || true
                        docker rm ${targetAppName} || true
                        docker run -d --name ${targetAppName} -p ${params.ROLLBACK_TARGET == 'dev' ? DEV_HOST_PORT : PROD_HOST_PORT}:3000 --env-file ${REMOTE_APP_DIR}/.env -e TZ=Asia/Bangkok --restart unless-stopped ${imageToDeploy}
                        docker image prune -af || true
                    """

                    sshagent(credentials: [env.SSH_CREDENTIALS_ID]) {
                        sh "ssh -o StrictHostKeyChecking=no ${env.REMOTE_USER}@${env.REMOTE_HOST_IP} \"${deployCmd}\""
                    }
                }
            }
            post {
                success {
                    script {
                        def targetAppName = (params.ROLLBACK_TARGET == 'dev') ? env.DEV_APP_NAME : env.PROD_APP_NAME
                        def targetUrl = (params.ROLLBACK_TARGET == 'dev') ? env.DEV_URL : env.PROD_URL
                        sendNotificationToN8n('success', "Rollback ${params.ROLLBACK_TARGET.toUpperCase()}", params.ROLLBACK_TAG, targetAppName, targetUrl)
                    }
                }
            }
        }
    }

    post {
        always {
            script {
                if (params.ACTION == 'Build & Deploy') {
                    echo 'Cleaning up Docker images and build cache on agent...'
                    try {
                        sh """
                            docker image rm -f ${DOCKER_REPO}:${env.IMAGE_TAG} || true
                            docker image rm -f ${DOCKER_REPO}:latest || true
                            docker system prune -f || true
                            docker builder prune -f || true
                        """
                    } catch (err) {
                        echo 'Could not clean up images, but continuing...'
                    }
                }
                echo 'Cleaning up workspace...'
                cleanWs()
            }
        }
        failure {
            sendNotificationToN8n('failed', 'Pipeline Failed', 'N/A', 'N/A', 'N/A')
        }
    }
}

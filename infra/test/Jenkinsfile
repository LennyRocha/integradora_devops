pipeline{
    agent any

    environment {
        COMPOSE_PROJECT_NAME='taller-test'
        COMPOSE_FILE='docker-compose.yml'
        ENV_FILE=credentials("taller-env-test")
    }

    stages{
        stage('Parar servicios'){
            steps {
                echo 'Deteniendo contenedores...'
                sh '''
                    docker compose -p ${COMPOSE_PROJECT_NAME} -f $COMPOSE_FILE --env-file ${ENV_FILE} down
                '''
            }
        }
        
        stage('Eliminar imagenes'){
            steps{
                echo 'Eliminando imágenes antiguas'
                sh '''
                    IMAGES=$(docker compose -p ${COMPOSE_PROJECT_NAME} -f $COMPOSE_FILE --env-file ${ENV_FILE} config --images | sort -u)

                    for IMAGE in $IMAGES; do
                    echo "Eliminando imagen: $IMAGE"
                    docker rmi "$IMAGE" || true
                    done
                '''
            }
        }
        
        stage('Construir imagenes'){
            steps{
                echo 'Creando nuevas imágenes...'
                sh '''
                docker compose -p ${COMPOSE_PROJECT_NAME} -f $COMPOSE_FILE --env-file ${ENV_FILE} build --no-cache
                '''
            }
        }
        
        stage('Levantar servicios'){
            steps{
                echo 'Levantando contenedores...'
                sh '''
                docker compose -p ${COMPOSE_PROJECT_NAME} -f $COMPOSE_FILE --env-file ${ENV_FILE} up -d
                '''
            }
        }

    }

    post {
        success {
            echo 'Ejecución del pipeline finalizada.'
        }

        failure {
            echo 'Error dentro de la ejecución del pipeline. Favor de revisar los logs de ejecución.'
        }
    }
}

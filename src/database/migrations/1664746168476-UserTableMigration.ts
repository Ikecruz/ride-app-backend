import {
    MigrationInterface,
    QueryRunner,
    Table,
    TableIndex,
} from "typeorm"

export class UserTableMigration1664746168476 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(
            new Table({
                name: "users",
                columns: [
                    {
                        name: "id",
                        type: "uuid",
                        isPrimary: true,
                    },
                    {
                        name: "name",
                        type: "varchar",
                    },
                    {
                        name: "email",
                        type: "varchar",
                        isUnique: true,
                    },
                    {
                        name: "password",
                        type: "varchar",
                    },
                    {
                        name: "created_at",
                        type: "timestamp",
                        default: "now()",
                    },
                    {
                        name: "updated_at",
                        type: "timestamp"
                    },
                ],
            }),
            true,
        );

        await queryRunner.createIndex(
            "users",
            new TableIndex({
                name: "INDEX_USERS_EMAIL",
                columnNames: [ "email" ]
            }),
        );

    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable("users");
        await queryRunner.dropIndex("users", "INDEX_USERS_EMAIL");
    }
}
